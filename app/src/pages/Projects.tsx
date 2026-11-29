import { useEffect, type ReactNode } from "react";
import { Reveal, SectionHead, ArrowRight, SubpageNav } from "../sections/shared";
import Footer from "../sections/Footer";
import { useLang, usePageTitle, type Lang } from "../i18n";
import { rootHref } from "../links";
import { dismissBoot } from "../boot";

/* 生态项目页：GenePad 的四个独立小项目（dsh-in-zotero / AAV 文献助手 / commonfeatures / CodonAtlas）
   叙述文案走 i18n（pr.*），规格表与分类 chips 属于结构化数据，按语言记录在本文件内。
   这批术语性短标签只录了 zh/en：镜像语言回落英文（pick），要做翻译时补对应键即可 */

type L = { zh: string; en: string } & Partial<Record<"de" | "ru" | "ja" | "ko" | "fr", string>>;

const pick = (l: L, lang: Lang): string => l[lang] ?? l.en;

const CF_REPO = "https://github.com/GenePad/genepad-commonfeatures/";
const CF_FEATURES = "https://github.com/GenePad/genepad-commonfeatures/blob/main/docs/FEATURES.md";
const CA_REPO = "https://github.com/GenePad/GenePadCodonAtlas";
const AAV_URL = "https://aav.genepad.cn/";
const ZT_REPO = "https://github.com/Masterchiefm/dsh-in-zotero";
const WC_REPO = "https://github.com/GenePad/wps-citation";
const ORG_URL = "https://github.com/GenePad";

const CF_CATS: { name: L; n: number }[] = [
  { name: { zh: "抗生素抗性", en: "Antibiotic resistance" }, n: 14 },
  { name: { zh: "复制起点", en: "Origins" }, n: 12 },
  { name: { zh: "原核启动子", en: "Bacterial promoters" }, n: 16 },
  { name: { zh: "原核终止子", en: "Bacterial terminators" }, n: 6 },
  { name: { zh: "原核调控", en: "Bacterial regulatory" }, n: 15 },
  { name: { zh: "哺乳动物启动子", en: "Mammalian promoters" }, n: 19 },
  { name: { zh: "哺乳动物 polyA", en: "Mammalian polyA" }, n: 4 },
  { name: { zh: "哺乳动物调控", en: "Mammalian regulatory" }, n: 10 },
  { name: { zh: "酵母元件", en: "Yeast elements" }, n: 17 },
  { name: { zh: "植物元件", en: "Plant elements" }, n: 8 },
  { name: { zh: "昆虫元件", en: "Insect elements" }, n: 4 },
  { name: { zh: "iGEM BioBrick 标准件", en: "iGEM BioBrick parts" }, n: 30 },
  { name: { zh: "AAV 载体元件", en: "AAV vectors" }, n: 15 },
  { name: { zh: "病毒载体元件", en: "Viral vectors" }, n: 9 },
  { name: { zh: "蛋白标签", en: "Protein tags" }, n: 34 },
  { name: { zh: "荧光蛋白", en: "Fluorescent proteins" }, n: 14 },
  { name: { zh: "报告酶", en: "Reporter enzymes" }, n: 7 },
  { name: { zh: "重组位点", en: "Recombination sites" }, n: 16 },
  { name: { zh: "引物结合位点", en: "Primer binding sites" }, n: 12 },
  { name: { zh: "其他", en: "Misc" }, n: 4 },
];

const CF_SPECS: { k: L; v: L }[] = [
  {
    k: { zh: "规模", en: "Scale" },
    v: { zh: "266 个元件 · 20 个分类", en: "266 elements · 20 categories" },
  },
  {
    k: { zh: "溯源", en: "Provenance" },
    v: {
      zh: "每条元件记录 NCBI 登录号 + 参考质粒名",
      en: "Each element records an NCBI accession + reference plasmid",
    },
  },
  {
    k: { zh: "格式", en: "Formats" },
    v: { zh: "GenBank (.gb) + FASTA (.fa) 双格式", en: "GenBank (.gb) + FASTA (.fa)" },
  },
  {
    k: { zh: "兼容", en: "Compatible" },
    v: {
      zh: "SnapGene / Benchling common features 库导入即用",
      en: "Import as a SnapGene / Benchling common features library",
    },
  },
  {
    k: { zh: "重建", en: "Rebuild" },
    v: {
      zh: "fetch_features.py · export.py · verify.py 质量门",
      en: "fetch_features.py · export.py · verify.py quality gate",
    },
  },
  {
    k: { zh: "许可", en: "License" },
    v: {
      zh: "MIT（元件序列为公共领域事实数据）",
      en: "MIT (element sequences are public-domain facts)",
    },
  },
];

const CA_SPECS: { k: L; v: L }[] = [
  {
    k: { zh: "上游", en: "Inputs" },
    v: {
      zh: "GTEx v8 基因中位 TPM + GENCODE release 50（注释 + CDS FASTA）",
      en: "GTEx v8 gene median TPM + GENCODE release 50 (GTF + CDS FASTA)",
    },
  },
  {
    k: { zh: "方法", en: "Method" },
    v: {
      zh: "按组织表达加权计数；每基因取一条代表性编码转录本",
      en: "Tissue-expression-weighted counting; one representative coding transcript per gene",
    },
  },
  {
    k: { zh: "输出", en: "Outputs" },
    v: {
      zh: "Frequency/1000 · 同义分数 · RSCU · CAI 权重 · 偏好密码子",
      en: "Frequency/1000 · synonymous fraction · RSCU · CAI weights · preferred codons",
    },
  },
  {
    k: { zh: "工程", en: "Engineering" },
    v: {
      zh: "Python 管线 · unittest · 发布检查与打包脚本",
      en: "Python pipeline · unittest · release check & packaging scripts",
    },
  },
  {
    k: { zh: "商用", en: "Commercial" },
    v: {
      zh: "附商用自查清单（COMMERCIAL_USE_CHECKLIST）",
      en: "Commercial-use checklist included",
    },
  },
  {
    k: { zh: "许可", en: "License" },
    v: {
      zh: "源码公开 · GenePad 专有许可（商用需书面授权）",
      en: "Source-available · GenePad Proprietary License (written agreement for commercial use)",
    },
  },
];

const CA_METRICS = [
  "FREQUENCY / 1000",
  "RSCU",
  "CAI WEIGHTS",
  "SYNONYMOUS FRACTION",
  "PREFERRED CODONS",
  "PER-TISSUE TABLES",
];

const AAV_SPECS: { k: L; v: L }[] = [
  {
    k: { zh: "定位", en: "Focus" },
    v: {
      zh: "腺相关病毒（AAV）研究方向",
      en: "Adeno-associated virus (AAV) research",
    },
  },
  {
    k: { zh: "交互", en: "Interface" },
    v: {
      zh: "对话式提问，用自然语言查询文献信息",
      en: "Conversational prompts; query the literature in plain language",
    },
  },
  {
    k: { zh: "获取", en: "Access" },
    v: {
      zh: "aav.genepad.cn · 浏览器即开即用",
      en: "aav.genepad.cn · ready in the browser",
    },
  },
  {
    k: { zh: "维护", en: "Maintained" },
    v: {
      zh: "GenePad 官方托管，与主项目同一标准迭代",
      en: "Hosted by GenePad, iterated to the same standard",
    },
  },
];

const AAV_FEATS: L[] = [
  { zh: "对话式文献问答", en: "Conversational literature Q&A" },
  { zh: "AAV 领域聚焦", en: "AAV-focused" },
  { zh: "在线使用 · 免安装", en: "Online · no installation" },
  { zh: "官方托管 · 持续迭代", en: "Officially hosted · continuously updated" },
];

const ZT_SPECS: { k: L; v: L }[] = [
  {
    k: { zh: "定位", en: "Focus" },
    v: {
      zh: "DeepSeek（dsh）× Zotero 的双向接入：Zotero 内嵌 AI 会话，dsh 也能直接操作文库",
      en: "Two-way integration of DeepSeek (dsh) with Zotero: AI chats inside Zotero, and your dsh drives the library",
    },
  },
  {
    k: { zh: "工具", en: "Tools" },
    v: {
      zh: "21 个 zotero_* 工具：检索、入库、读全文、批注、定位高亮、阅读器操作、Word 引文",
      en: "21 zotero_* tools: search, add items, full text, annotations, locating, reader actions, Word citations",
    },
  },
  {
    k: { zh: "宿主", en: "Host" },
    v: {
      zh: "Zotero 7 及以上（在 Zotero 10 上开发实测）",
      en: "Zotero 7 and above (developed and tested on Zotero 10)",
    },
  },
  {
    k: { zh: "许可", en: "License" },
    v: {
      zh: "MIT 开源",
      en: "MIT open source",
    },
  },
];

const ZT_FEATS: L[] = [
  { zh: "内嵌 AI 会话窗", en: "Embedded AI chat window" },
  { zh: "阅读器助手 · 按文献绑定会话", en: "Reader assistant · per-article sessions" },
  { zh: "划词流式翻译", en: "Streaming selection translation" },
  { zh: "AI 重新获取元数据", en: "AI metadata refetch" },
  { zh: "AI 生成带引文的 Word 文档", en: "AI-generated Word documents with live citations" },
  { zh: "文库整理 · 列表定位", en: "Library cleanup · list locating" },
];

const WC_SPECS: { k: L; v: L }[] = [
  {
    k: { zh: "定位", en: "Focus" },
    v: {
      zh: "为 WPS 文字补上 Zotero 引文集成（官方仅支持 Word / LibreOffice / Google Docs）",
      en: "Adds the WPS Writer citation integration Zotero officially lacks (Word / LibreOffice / Google Docs only)",
    },
  },
  {
    k: { zh: "机制", en: "Mechanism" },
    v: {
      zh: "HTTP 桥接 Zotero integration 协议；引文选择窗口仍由 Zotero 提供",
      en: "HTTP bridge into Zotero's integration protocol; citation picking stays in Zotero",
    },
  },
  {
    k: { zh: "安装", en: "Install" },
    v: {
      zh: "启动时自动检测本机 WPS 并装好引用加载项，免手动配置",
      en: "Detects the local WPS installation and installs the add-in automatically — no manual setup",
    },
  },
  {
    k: { zh: "维护", en: "Updates" },
    v: {
      zh: "随插件自动 / 手动更新（update.json）",
      en: "Auto / manual updates alongside the plugin (update.json)",
    },
  },
  {
    k: { zh: "许可", en: "License" },
    v: {
      zh: "MIT 开源",
      en: "MIT open source",
    },
  },
];

const WC_FEATS: L[] = [
  { zh: "添加 / 编辑引文", en: "Add / edit citations" },
  { zh: "参考文献列表自动生成", en: "Auto-built bibliography" },
  { zh: "插入笔记 · 批注", en: "Insert notes · annotations" },
  { zh: "文档首选项 · 引用格式切换", en: "Document preferences · style switching" },
  { zh: "一键刷新 · 取消引文链接", en: "One-click refresh · unlink citations" },
  { zh: "用法与 Word 版一致", en: "Mirrors the Word workflow" },
];

function SpecTable({ rows, lang }: { rows: { k: L; v: L }[]; lang: Lang }) {
  return (
    <dl className="mt-4">
      {rows.map((r) => (
        <div
          key={r.k.en}
          className="grid grid-cols-[76px_1fr] gap-4 border-b border-line py-3 last:border-b-0 md:grid-cols-[104px_1fr]"
        >
          <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
            {pick(r.k, lang)}
          </dt>
          <dd className="text-[13px] leading-6 text-ink/75">{pick(r.v, lang)}</dd>
        </div>
      ))}
    </dl>
  );
}

/* 大字入口：h2/h3 大标题本身就是项目的主入口（与卡片底部第一条链接同目标），
   悬停变亮绿 + 箭头右移提示可点；ext 为真时新标签打开外链 */
function TitleEntry({
  href,
  ext,
  children,
}: {
  href: string;
  ext?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target={ext ? "_blank" : undefined}
      rel={ext ? "noreferrer" : undefined}
      className="group inline-flex items-center gap-2.5 transition-colors hover:text-gfp-deep"
    >
      {children}
      <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
    </a>
  );
}

export default function Projects() {
  const { t, lang } = useLang();
  usePageTitle("title.projects");
  useEffect(() => dismissBoot(), []);

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SubpageNav tag="PROJECTS" />
      <main className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-24">
        <SectionHead
          index="06"
          eyebrow={t("pr.eyebrow") as string}
          title={t("pr.title")}
          titleTag="h1"
        >
          {t("pr.lead")}
        </SectionHead>

        {/* 01 · Zotero AI 插件 */}
        <section className="mb-16">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-6 border-t-2 border-ink pt-6">
              <h2 className="flex items-baseline gap-4">
                <span className="font-mono text-[12px] font-medium tracking-[0.2em] text-gfp-deep">
                  01
                </span>
                <span className="text-[24px] font-bold leading-none tracking-tight md:text-[30px]">
                  {t("pr.zt.head")}
                </span>
              </h2>
              <span className="hidden pb-1 font-mono text-[11px] tracking-[0.3em] uppercase text-ink/45 sm:block">
                DSH-IN-ZOTERO
              </span>
            </div>
          </Reveal>

          <Reveal>
            <article className="border border-line bg-paper">
              <div className="border-b border-line p-6 md:p-8">
                <span className="font-mono text-[10px] tracking-[0.22em] text-gfp-deep">
                  DEEPSEEK DSH × ZOTERO · 21 TOOLS · MIT OPEN SOURCE
                </span>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                  <h3 className="text-[22px] font-bold tracking-tight md:text-[26px]">
                    <TitleEntry href={rootHref("dsh-in-zotero")}>{t("pr.zt.title")}</TitleEntry>
                  </h3>
                  <span className="font-mono text-[12px] text-ink/50">dsh-in-zotero</span>
                  <span className="border border-gfp-deep/40 px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-gfp-deep">
                    MIT · OPEN SOURCE
                  </span>
                </div>
                <p className="mt-4 max-w-3xl text-[14px] leading-7 text-ink/70">{t("pr.zt.desc")}</p>
              </div>

              <div className="grid gap-px bg-line lg:grid-cols-2">
                <div className="bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.specs")}
                  </p>
                  <SpecTable rows={ZT_SPECS} lang={lang} />
                </div>
                <div className="flex flex-col bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.zt.featsTitle")}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {ZT_FEATS.map((f) => (
                      <li
                        key={f.en}
                        className="border border-line-strong bg-ink/[0.02] px-2.5 py-1 text-[12px] text-ink/70"
                      >
                        {pick(f, lang)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <div className="border-l-2 border-gfp-deep bg-ink/[0.03] px-4 py-3.5">
                      <p className="text-[12.5px] leading-6 text-ink/70">{t("pr.zt.usage")}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line px-6 py-4 font-mono text-[11px] tracking-[0.16em] md:px-8">
                <a
                  href={rootHref("dsh-in-zotero")}
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  OVERVIEW · DSH-IN-ZOTERO
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href={ZT_REPO}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  GITHUB REPOSITORY
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          </Reveal>
        </section>

        {/* 02 · WPS 引文插件 */}
        <section className="mb-16">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-6 border-t-2 border-ink pt-6">
              <h2 className="flex items-baseline gap-4">
                <span className="font-mono text-[12px] font-medium tracking-[0.2em] text-gfp-deep">
                  02
                </span>
                <span className="text-[24px] font-bold leading-none tracking-tight md:text-[30px]">
                  {t("pr.wc.head")}
                </span>
              </h2>
              <span className="hidden pb-1 font-mono text-[11px] tracking-[0.3em] uppercase text-ink/45 sm:block">
                WPS CITATION
              </span>
            </div>
          </Reveal>

          <Reveal>
            <article className="border border-line bg-paper">
              <div className="border-b border-line p-6 md:p-8">
                <span className="font-mono text-[10px] tracking-[0.22em] text-gfp-deep">
                  ZOTERO × WPS WRITER · CITATIONS &amp; BIBLIOGRAPHY · MIT OPEN SOURCE
                </span>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                  <h3 className="text-[22px] font-bold tracking-tight md:text-[26px]">
                    <TitleEntry href={WC_REPO} ext>
                      {t("pr.wc.title")}
                    </TitleEntry>
                  </h3>
                  <span className="font-mono text-[12px] text-ink/50">wps-citation</span>
                  <span className="border border-gfp-deep/40 px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-gfp-deep">
                    MIT · OPEN SOURCE
                  </span>
                </div>
                <p className="mt-4 max-w-3xl text-[14px] leading-7 text-ink/70">{t("pr.wc.desc")}</p>
              </div>

              <div className="grid gap-px bg-line lg:grid-cols-2">
                <div className="bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.specs")}
                  </p>
                  <SpecTable rows={WC_SPECS} lang={lang} />
                </div>
                <div className="flex flex-col bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.wc.featsTitle")}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {WC_FEATS.map((f) => (
                      <li
                        key={f.en}
                        className="border border-line-strong bg-ink/[0.02] px-2.5 py-1 text-[12px] text-ink/70"
                      >
                        {pick(f, lang)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <div className="border-l-2 border-gfp-deep bg-ink/[0.03] px-4 py-3.5">
                      <p className="text-[12.5px] leading-6 text-ink/70">{t("pr.wc.usage")}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line px-6 py-4 font-mono text-[11px] tracking-[0.16em] md:px-8">
                <a
                  href={WC_REPO}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  GITHUB REPOSITORY
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          </Reveal>
        </section>

        {/* 03 · AAV 文献助手 */}
        <section className="mb-16">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-6 border-t-2 border-ink pt-6">
              <h2 className="flex items-baseline gap-4">
                <span className="font-mono text-[12px] font-medium tracking-[0.2em] text-gfp-deep">
                  03
                </span>
                <span className="text-[24px] font-bold leading-none tracking-tight md:text-[30px]">
                  {t("pr.aav.head")}
                </span>
              </h2>
              <span className="hidden pb-1 font-mono text-[11px] tracking-[0.3em] uppercase text-ink/45 sm:block">
                AAV ASSISTANT
              </span>
            </div>
          </Reveal>

          <Reveal>
            <article className="border border-line bg-paper">
              <div className="border-b border-line p-6 md:p-8">
                <span className="font-mono text-[10px] tracking-[0.22em] text-gfp-deep">
                  LITERATURE Q&amp;A · CONVERSATIONAL · ONLINE
                </span>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                  <h3 className="text-[22px] font-bold tracking-tight md:text-[26px]">
                    <TitleEntry href={AAV_URL} ext>
                      {t("pr.aav.title")}
                    </TitleEntry>
                  </h3>
                  <span className="font-mono text-[12px] text-ink/50">aav.genepad.cn</span>
                  <span className="border border-line-strong px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-ink/55">
                    ONLINE SERVICE
                  </span>
                </div>
                <p className="mt-4 max-w-3xl text-[14px] leading-7 text-ink/70">
                  {t("pr.aav.desc")}
                </p>
              </div>

              <div className="grid gap-px bg-line lg:grid-cols-2">
                <div className="bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.specs")}
                  </p>
                  <SpecTable rows={AAV_SPECS} lang={lang} />
                </div>
                <div className="flex flex-col bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.aav.featsTitle")}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {AAV_FEATS.map((f) => (
                      <li
                        key={f.en}
                        className="border border-line-strong bg-ink/[0.02] px-2.5 py-1 text-[12px] text-ink/70"
                      >
                        {pick(f, lang)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <div className="border-l-2 border-gfp-deep bg-ink/[0.03] px-4 py-3.5">
                      <p className="text-[12.5px] leading-6 text-ink/70">{t("pr.aav.usage")}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line px-6 py-4 font-mono text-[11px] tracking-[0.16em] md:px-8">
                <a
                  href={AAV_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  OPEN TOOL · AAV.GENEPAD.CN
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          </Reveal>
        </section>

        {/* 04 · 质粒通用元件库 */}
        <section className="mb-16">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-6 border-t-2 border-ink pt-6">
              <h2 className="flex items-baseline gap-4">
                <span className="font-mono text-[12px] font-medium tracking-[0.2em] text-gfp-deep">
                  04
                </span>
                <span className="text-[24px] font-bold leading-none tracking-tight md:text-[30px]">
                  {t("pr.cf.head")}
                </span>
              </h2>
              <span className="hidden pb-1 font-mono text-[11px] tracking-[0.3em] uppercase text-ink/45 sm:block">
                COMMON FEATURES
              </span>
            </div>
          </Reveal>

          <Reveal>
            <article className="border border-line bg-paper">
              <div className="border-b border-line p-6 md:p-8">
                <span className="font-mono text-[10px] tracking-[0.22em] text-gfp-deep">
                  266 ELEMENTS · 20 CATEGORIES · GENBANK + FASTA
                </span>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                  <h3 className="text-[22px] font-bold tracking-tight md:text-[26px]">
                    <TitleEntry href={CF_REPO} ext>
                      {t("pr.cf.title")}
                    </TitleEntry>
                  </h3>
                  <span className="font-mono text-[12px] text-ink/50">genepad-commonfeatures</span>
                  <span className="border border-gfp-deep/40 px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-gfp-deep">
                    MIT
                  </span>
                </div>
                <p className="mt-4 max-w-3xl text-[14px] leading-7 text-ink/70">{t("pr.cf.desc")}</p>
              </div>

              <div className="grid gap-px bg-line lg:grid-cols-2">
                <div className="bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.specs")}
                  </p>
                  <SpecTable rows={CF_SPECS} lang={lang} />
                </div>
                <div className="flex flex-col bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.cf.catsTitle")}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {CF_CATS.map((c) => (
                      <li
                        key={c.name.en}
                        className="border border-line-strong bg-ink/[0.02] px-2.5 py-1 text-[12px] text-ink/70"
                      >
                        {pick(c.name, lang)}
                        <span className="ml-1.5 font-mono text-[10px] text-ink/40">{c.n}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <div className="border-l-2 border-gfp-deep bg-ink/[0.03] px-4 py-3.5">
                      <p className="text-[12.5px] leading-6 text-ink/70">{t("pr.cf.usage")}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line px-6 py-4 font-mono text-[11px] tracking-[0.16em] md:px-8">
                <a
                  href={CF_REPO}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  GITHUB REPOSITORY
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href={CF_FEATURES}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  ELEMENT LIST · FEATURES.MD
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          </Reveal>
        </section>

        {/* 05 · 组织特异性密码子图谱 */}
        <section className="mb-16">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-6 border-t-2 border-ink pt-6">
              <h2 className="flex items-baseline gap-4">
                <span className="font-mono text-[12px] font-medium tracking-[0.2em] text-gfp-deep">
                  05
                </span>
                <span className="text-[24px] font-bold leading-none tracking-tight md:text-[30px]">
                  {t("pr.ca.head")}
                </span>
              </h2>
              <span className="hidden pb-1 font-mono text-[11px] tracking-[0.3em] uppercase text-ink/45 sm:block">
                CODON ATLAS
              </span>
            </div>
          </Reveal>

          <Reveal>
            <article className="border border-line bg-paper">
              <div className="border-b border-line p-6 md:p-8">
                <span className="font-mono text-[10px] tracking-[0.22em] text-gfp-deep">
                  GTEX V8 · GENCODE 50 · EXPRESSION-WEIGHTED
                </span>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                  <h3 className="text-[22px] font-bold tracking-tight md:text-[26px]">
                    <TitleEntry href={CA_REPO} ext>
                      {t("pr.ca.title")}
                    </TitleEntry>
                  </h3>
                  <span className="font-mono text-[12px] text-ink/50">GenePadCodonAtlas</span>
                  <span className="border border-line-strong px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-ink/55">
                    SOURCE-AVAILABLE · PROPRIETARY
                  </span>
                </div>
                <p className="mt-4 max-w-3xl text-[14px] leading-7 text-ink/70">{t("pr.ca.desc")}</p>
              </div>

              <div className="grid gap-px bg-line lg:grid-cols-2">
                <div className="bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.specs")}
                  </p>
                  <SpecTable rows={CA_SPECS} lang={lang} />
                </div>
                <div className="flex flex-col bg-paper p-6 md:p-8">
                  <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink/45">
                    {t("pr.ca.metricsTitle")}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {CA_METRICS.map((m) => (
                      <li
                        key={m}
                        className="border border-line-strong bg-ink/[0.02] px-2.5 py-1 font-mono text-[10.5px] tracking-[0.08em] text-ink/70"
                      >
                        {m}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <div className="border-l-2 border-gfp-deep bg-ink/[0.03] px-4 py-3.5">
                      <p className="text-[12.5px] leading-6 text-ink/70">{t("pr.ca.usage")}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line px-6 py-4 font-mono text-[11px] tracking-[0.16em] md:px-8">
                <a
                  href={CA_REPO}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-gfp-deep hover:underline"
                >
                  GITHUB REPOSITORY
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          </Reveal>
        </section>

        <Reveal>
          <div className="border-l-2 border-gfp-deep bg-ink/[0.03] px-5 py-4">
            <p className="text-[13px] leading-7 text-ink/70">{t("pr.org.text")}</p>
            <p className="mt-2 font-mono text-[11px] tracking-[0.14em]">
              <a
                href={ORG_URL}
                target="_blank"
                rel="noreferrer"
                className="text-gfp-deep hover:underline"
              >
                GITHUB.COM/GENEPAD →
              </a>
            </p>
          </div>
        </Reveal>
      </main>
      <Footer />
    </div>
  );
}
