import { useEffect, useState } from "react";
import { Reveal, SectionHead, ArrowRight } from "./shared";
import { useLang } from "../i18n";
import { feedbackApiUrl, openFeedback } from "../feedback";

/* ── 主页「用户反馈」分节（07，位于下载区之上）：留言卡片跑马灯 ──
   数据来自公开 list 接口（contact 服务端已脱敏）；单行卡片无缝循环滚动
   （复用 index.css 的 gp-marquee：复制一份数组整体平移 -50% 首尾相接，
   条数过少时先加倍再复制保证铺满一屏），滚动时长随条数自适应；
   悬停暂停；prefers-reduced-motion 时静止平铺。无留言时展示空态引导。
   样式与全站分节(SectionHead + Reveal + mono)一致。 */

interface FeedbackItem {
  id: string;
  text: string;
  contact: string | null;
  createdAt: number;
}

export default function FeedbackSection({ index }: { index: string }) {
  const { t, lang } = useLang();
  const [items, setItems] = useState<FeedbackItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);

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

  /* 无缝循环：条数过少时先加倍，保证 track 平移 -50% 时首尾相接且铺满一屏 */
  const half =
    items && items.length > 0 && items.length < 5 ? [...items, ...items] : (items ?? []);
  const row = [...half, ...half];
  /* 滚动时长随条数增长，长列表不至于滚太快 */
  const duration = Math.min(300, Math.max(30, (items?.length ?? 1) * 10));

  /* 系统偏好减少动态：静止平铺（不滚动） */
  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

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
            {/* 留言跑马灯：悬停暂停，系统偏好减少动态时静止 */}
            <div
              className="mt-12 overflow-hidden border-y border-line"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div
                className="gp-marquee-track flex w-max items-stretch gap-px bg-line"
                style={{
                  animationDuration: `${duration}s`,
                  animationPlayState: paused || reduceMotion ? "paused" : "running",
                }}
              >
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
          </Reveal>
        )}
      </div>
    </section>
  );
}
