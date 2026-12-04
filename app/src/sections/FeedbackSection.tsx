import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal, SectionHead, ArrowRight } from "./shared";
import { useLang } from "../i18n";
import { feedbackApiUrl, openFeedback } from "../feedback";

/* ── 主页「用户反馈」分节（07，位于下载区之上）：留言卡片跑马灯 ──
   数据来自公开 list 接口（contact 服务端已脱敏）。单行卡片连续循环滚动：
   scrollLeft 由 rAF 驱动，内容复制一份数组（条数 <5 先加倍铺满一屏），
   越过半程即回绕，首尾无缝；滚动时长随条数自适应。
   手动控制保留：左右箭头按卡平滑步进、圆点按屏跳转、触屏/滚轮直接横滑；
   任何手动操作后自动滚动暂停 MANUAL_HOLD_MS 再恢复；悬停暂停；
   prefers-reduced-motion 不自动滚动（手动仍可用）。无留言时展示空态引导。
   样式与全站分节(SectionHead + Reveal + mono)一致。 */

interface FeedbackItem {
  id: string;
  text: string;
  contact: string | null;
  createdAt: number;
}

/* 手动操作后自动滚动恢复的等待时长 */
const MANUAL_HOLD_MS = 4000;

export default function FeedbackSection({ index }: { index: string }) {
  const { t, lang } = useLang();
  const [items, setItems] = useState<FeedbackItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  /* 圆点：半程内容按视口宽分屏，active 为当前落点（rAF 里节流更新） */
  const [screens, setScreens] = useState(1);
  const [active, setActive] = useState(0);

  const viewportRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const reduceRef = useRef(false);
  const screensRef = useRef(1);
  /* 手动操作有效期至（ms 时间戳）；期间自动滚动让位，避免与平滑滚动打架 */
  const holdRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    fetch(feedbackApiUrl(`/api/feedback/list?limit=30`), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ items?: FeedbackItem[] }>;
      })
      .then((json) => {
        if (!cancelled) setItems(json.items ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setFailed(true);
        }
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  /* 无缝循环：条数过少时先加倍，保证半程宽度铺满一屏且首尾内容相接 */
  const half =
    items && items.length > 0 && items.length < 5 ? [...items, ...items] : (items ?? []);
  const row = [...half, ...half];

  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  /* 自动滚动主循环：推进 scrollLeft、半程回绕、按视口分屏更新圆点 */
  useEffect(() => {
    if (!items?.length) return;
    let raf = 0;
    let last = performance.now();
    let lastIdx = -1;
    const pxPerSec = (el: HTMLDivElement) =>
      el.scrollWidth / 2 / Math.min(300, Math.max(30, items.length * 10));
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const el = viewportRef.current;
      if (!el) {
        last = now;
        return;
      }
      const halfW = el.scrollWidth / 2;
      if (halfW <= 0) {
        last = now;
        return;
      }
      if (
        !pausedRef.current &&
        !reduceRef.current &&
        now >= holdRef.current &&
        now > last
      ) {
        el.scrollLeft += ((pxPerSec(el) * (now - last)) / 1000);
      }
      last = now;
      /* 回绕到 [0, halfW)：内容前后两半完全相同，肉眼不可见 */
      if (el.scrollLeft >= halfW) el.scrollLeft -= halfW;
      /* 圆点状态（仅在值变化时 setState，避免每帧重渲染） */
      const n = Math.max(1, Math.round(halfW / el.clientWidth));
      if (n !== screensRef.current) {
        screensRef.current = n;
        setScreens(n);
      }
      const idx = Math.min(n - 1, Math.floor((el.scrollLeft % halfW) / el.clientWidth));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setActive(idx);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [items]);

  /* 手动操作入口：置 hold，让自动滚动让路 */
  const hold = useCallback(() => {
    holdRef.current = performance.now() + MANUAL_HOLD_MS;
  }, []);

  /* 箭头：按一张卡宽平滑步进；向左且靠近起点时先瞬移半程（内容相同，不可见） */
  const stepBy = (dir: 1 | -1) => {
    const el = viewportRef.current;
    if (!el) return;
    hold();
    const card = el.firstElementChild as HTMLElement | null;
    const dx = (card ? card.offsetWidth : 320) + 1;
    if (dir < 0 && el.scrollLeft < dx) el.scrollLeft += el.scrollWidth / 2;
    el.scrollBy({ left: dir * dx, behavior: "smooth" });
  };

  /* 圆点：跳到第 i 屏起点（落在 [0, halfW) 内） */
  const goTo = (i: number) => {
    const el = viewportRef.current;
    if (!el) return;
    hold();
    const halfW = el.scrollWidth / 2;
    const target = ((i * el.clientWidth) % halfW + halfW) % halfW;
    el.scrollTo({ left: target, behavior: "smooth" });
  };

  const locale = lang === "zh" ? "zh-CN" : "en-US";
  const fmtDate = (ms: number) =>
    new Date(ms).toLocaleDateString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-24">
        <SectionHead index={index} eyebrow={t("fbw.eyebrow") as string} title={t("fbw.title")}>
          {t("fbw.lead")}
        </SectionHead>

        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={openFeedback}
              className="group inline-flex items-center gap-2.5 bg-ink px-6 py-3.5 text-[14px] font-medium text-paper transition-colors hover:bg-gfp-deep"
            >
              {t("fbw.write")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href="feedback"
              className="group inline-flex items-center gap-2 border border-line px-5 py-3 font-mono text-[12px] tracking-[0.14em] text-ink/70 transition-colors hover:border-gfp-deep hover:text-gfp-deep"
            >
              {t("fbw.viewAll")}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </a>
            {items && (
              <p className="font-mono text-[11px] tracking-[0.18em] text-ink/45">
                {items.length.toLocaleString(locale)} {t("fbw.messages")}
              </p>
            )}
          </div>
        </Reveal>

        {failed ? (
          <div className="mt-12 border border-line px-6 py-14 text-center text-[13px] text-ink/60">
            {t("fbw.error")}
          </div>
        ) : !items ? (
          <div className="mt-12 flex justify-center" aria-hidden>
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-ink/15 border-t-gfp-deep" />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12 border border-line px-6 py-14 text-center">
            <p className="text-[13.5px] leading-7 text-ink/65">{t("fbw.empty")}</p>
            <button
              onClick={openFeedback}
              className="mt-5 border border-gfp-deep/45 px-5 py-2.5 font-mono text-[12px] tracking-[0.14em] text-gfp-deep transition-colors hover:bg-gfp-deep hover:text-paper"
            >
              {t("fbw.write")}
            </button>
          </div>
        ) : (
          <Reveal delay={140}>
            {/* 留言跑马灯：悬停暂停；箭头/圆点/触屏横滑均可手动，操作后自动滚动稍候再续 */}
            <div
              className="mt-12"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div
                ref={viewportRef}
                className="gp-no-scrollbar overflow-x-auto border-y border-line"
                onWheel={hold}
                onTouchStart={hold}
              >
                <div className="flex w-max items-stretch gap-px bg-line">
                  {row.map((item, i) => (
                    <article
                      key={`${item.id}-${i}`}
                      className="flex min-h-[220px] w-[300px] shrink-0 flex-col bg-paper p-6 sm:w-[360px] md:p-7"
                    >
                      <span className="font-mono text-[20px] leading-none text-gfp-deep/60">“</span>
                      <p className="mt-3 flex-1 overflow-hidden text-[13.5px] leading-7 text-ink/85 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:6]">
                        {item.text}
                      </p>
                      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 font-mono text-[10.5px] tracking-[0.12em] text-ink/45">
                        <span>{fmtDate(item.createdAt)}</span>
                        {item.contact && (
                          <span className="text-ink/55">✉ {item.contact}</span>
                        )}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              {/* 手动控制：圆点（按屏跳转）+ 箭头（按卡步进） */}
              <div className="mt-6 flex items-center justify-between">
                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label={t("fbw.title") as string}
                >
                  {Array.from({ length: screens }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      aria-label={`${i + 1} / ${screens}`}
                      aria-current={i === active}
                      className={`h-1.5 w-6 transition-colors ${
                        i === active ? "bg-gfp-deep" : "bg-ink/15 hover:bg-ink/30"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => stepBy(-1)}
                    aria-label={t("fbw.prev") as string}
                    className="flex h-10 w-10 items-center justify-center border border-line font-mono text-ink/60 transition-colors hover:border-gfp-deep hover:text-gfp-deep"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => stepBy(1)}
                    aria-label={t("fbw.next") as string}
                    className="flex h-10 w-10 items-center justify-center border border-line font-mono text-ink/60 transition-colors hover:border-gfp-deep hover:text-gfp-deep"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
