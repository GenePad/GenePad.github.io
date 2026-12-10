import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { mirrorOf, type MirrorLang } from "./links";
import de from "./lang/de";
import ru from "./lang/ru";
import ja from "./lang/ja";
import ko from "./lang/ko";
import fr from "./lang/fr";

/* Lang 与镜像表的 zh/en/de/ru/ja/ko/fr 对应；zh/en 是主站可切换的两种语言，
   其余五种仅在各自的纯语言镜像站点（de/ru/jp/kr/fr.genepad.cn）上出现 */
export type Lang = MirrorLang;

/* ── 文案词典：zh 为基准，en 逐条对照，其余语言见 src/lang/ ── */
/* zh 单独成常量：TKey 从它取 key，避免 dict（含 extraDicts → Record<TKey,…>）与 TKey 循环引用 */
const zhDict = {
    // Nav
    "nav.workbench": "图谱工作台",
    "nav.daynight": "昼夜模式",
    "nav.sanger": "测序比对",
    "nav.toolbox": "工具箱",
    "nav.download": "下载",
    "nav.library": "基因文件库",
    "nav.ngs": "NGS 数据查看",
    "nav.tutorial": "使用教程",
    "nav.docs": "技术文档",
    "nav.projects": "生态项目",
    "nav.stats": "实时数据",
    "nav.cta": "免费下载/升级",
    "nav.lang": "EN",

    // Page titles（运行时标题随语言切换；静态 HTML 中的 <title> 与页面语言一致：根路径中文、en.genepad.cn 英文）
    "title.home": "基因工坊 GenePad - 分子生物学基因图谱编辑器",
    "title.library": "基因文件库 - GenePad | 质粒文件检索与管理",
    "title.ngs": "NGS 数据查看 - GenePad | FASTQ 测序数据查看与文库丰度分析",
    "title.tutorial": "使用教程 - GenePad | AI 配置 · 基因文件库 · NGS 文件分析",
    "title.tutorial.ai": "配置 AI 教程 - GenePad | DeepSeek API 密钥获取与设置",
    "title.tutorial.library": "基因文件库教程 - GenePad | 质粒入库、检索与 AI 标签",
    "title.tutorial.ngs": "NGS 数据分析教程 - GenePad | fastq.gz 查看与文库丰度报告",
    "title.tutorial.lang": "配置任意语言教程 - GenePad | AI 翻译生成语言包",
    "title.tutorial.langpack": "设置界面语言教程 - GenePad | 内置语言与官方语言包导入",
    "title.tutorial.primers": "导入已有引物教程 - GenePad | 把打开过的质粒里的引物复用到当前选区",
    "title.tutorial.add-primer": "添加引物教程 - GenePad | 选中一段序列，直接加为引物",
    "title.projects": "生态项目 - GenePad | 质粒元件库与密码子图谱",
    "title.tech": "开发者技术文档 - GenePad",
    "title.stats": "实时数据 - GenePad | 公开使用统计",
    "title.feedback": "留言与反馈 - GenePad | 公开用户留言",

    // Hero
    "hero.badge": "免费公测中",
    "hero.badgeEn": "Free Beta · Cross-platform",
    "hero.titleCn": "基因工坊",
    "hero.titleEn": "Gene Map Editor",
    "hero.desc":
      "面向日常分子克隆的跨平台基因图谱编辑器：浏览与编辑质粒图谱、管理序列标注、分析酶切位点、比对 Sanger 测序峰图，覆盖克隆设计与结果核验的完整流程。",
    "hero.download": "免费下载/升级",
    "hero.features": "图谱 · 标注 · 酶切 · 引物 · 峰图",
    "hero.platforms": "支持平台",
    "hero.langBtn": "如何设置语言",

    // Workbench
    "wb.eyebrow": "Workbench · 图谱工作台",
    "wb.title": <>图谱、序列与分析的一体化工作台</>,
    "wb.lead":
      "图谱浏览、序列编辑、酶切位点查询与蛋白属性计算集成于同一界面，各视图按所选对象联动定位。",
    "wb.1.name": "整体图谱",
    "wb.1.desc":
      "支持环形与线性视图一键切换；启动子、CDS、复制起点、poly(A) 信号等元件按类别分层着色，标签自动避让，元件众多的载体仍可保持图谱清晰可读。",
    "wb.2.name": "图谱直达序列",
    "wb.2.desc":
      "在标注表中选定条目，序列视图即定位至对应碱基区间，并同步显示选区长度、GC 含量与 Tm 值；图谱与序列双向联动。",
    "wb.3.name": "酶切位点",
    "wb.3.desc":
      "酶切位点直接标注于双链序列，悬停即可查看识别序列、链方向与上下切口位置，5′ 突出末端明确标示，便于快速核验克隆方案。",
    "wb.4.name": "蛋白属性",
    "wb.4.desc":
      "选中 CDS 即可实时计算分子量、等电点、GRAVY、脂肪族指数与消光系数；等电点内置 19 种算法供对照，默认输出文献推荐的算法结果。",

    // DayNight
    "dn.eyebrow": "Light & Dark · 昼夜模式",
    "dn.title": (
      <>
        明暗双主题，
        <br />
        为长时间工作而设计
      </>
    ),
    "dn.lead":
      "同一研究界面提供两套完整配色：明亮主题适用于投影、演示与日间环境；深色主题降低夜间长时间使用的视觉负担。",
    "dn.day": "白天 DAY",
    "dn.night": "夜间 NIGHT",
    "dn.state.day": "▸ LIGHT THEME — 明亮主题运行中",
    "dn.state.night": "▸ DARK THEME — 深色主题运行中",
    "dn.caption.day": "DAY MODE — 同一载体在明亮主题下的完整视图",
    "dn.caption.night": "NIGHT MODE — 图谱、序列与酶切位点的深色主题渲染",
    "dn.alt.day": "GenePad 明亮主题",
    "dn.alt.night": "GenePad 深色主题",

    // Sanger
    "sg.eyebrow": "Sanger Trace · 测序比对",
    "sg.title": (
      <>
        Sanger 测序结果与参考序列
        <br />
        逐碱基比对
      </>
    ),
    "sg.lead":
      "导入 AB1 峰图文件，色谱、reads 与参考序列按碱基逐一对齐，结果中直接给出比对一致率与 E-value，可据此判断各测序反应的质量及错配位置。",
    "sg.badge.format": "AB1 峰图",
    "sg.shot1": "2KB-RCA-F — 峰图与参考序列逐碱基对齐",
    "sg.shot2": "TOP STRAND — 错配位点以红色标出",

    // Toolbox
    "tb.eyebrow": "Toolbox · 工具箱",
    "tb.title": <>丰富的工具箱</>,
    "tb.lead":
      "选中序列后，电泳模拟与 sgRNA 设计可直接自右键菜单调用；全局工具箱提供 AI 助手与基因文件库；多语言界面与「打开方式」支持，便于与既有工作流整合。",
    "tb.groupA": "右键菜单",
    "tb.groupB": "全局工具箱",
    "tb.groupC": "开放性",
    "tb.c1.name": "DNA 电泳模拟",
    "tb.c1.desc":
      "选中序列后经右键菜单启动电泳模拟，预览琼脂糖凝胶条带位置；内置 Trans2K® 等主流分子量标准，可在实验前预估电泳结果。",
    "tb.c2.name": "蛋白电泳模拟",
    "tb.c2.desc":
      "SDS-PAGE 模拟：选中 CDS 或氨基酸区段即可上样，以 PageRuler 等预染分子量标准为参照，实时计算条带位置。",
    "tb.c3.name": "CRISPR sgRNA 设计",
    "tb.c3.desc":
      "支持 SpCas9、xCas9、Cas12a/b、TnpB 等 12 种识别布局，PAM 方向、种子区长度与脱靶过滤均可配置，候选序列可一键标注回图谱。",
    "tb.t1.name": "AI 助手",
    "tb.t1.desc":
      "可直接读写当前文件的序列、标注与引物；添加 feature、计算 Tm、翻译蛋白、预测 ORF 等操作均可以自然语言指令完成。",
    "tb.t2.name": "基因文件库",
    "tb.t2.desc":
      "打开过的载体文件自动建立索引，AI 批量生成性质标签，支持监视文件夹；可依据质粒属性检索定位文件，无需记忆文件名，也可通过 AI 助手检索。仅建立索引，不改动原始文件。",
    "tb.o1.name": "多语言",
    "tb.o1.desc":
      "内置中、英、日、法、德、俄六种界面语言；支持导出语言包，并可通过 AI 辅助翻译接入自定义语言。",
    "tb.o2.name": "开放协作",
    "tb.o2.desc":
      "内置「打开方式」：可将文件一键交给 SnapGene、VS Code 或其他指定工具处理，与既有工作流协同，不限制文件的使用方式。",
    "tb.more": "详细介绍",

    // 首页基因文件库推荐节
    "lp.lead":
      "基因文件库将分散存储的质粒文件统一纳入可检索索引，支持按项目、按存储路径、按 AI 生成标签三种方式管理；无需记忆文件名与路径，凭一至两项属性特征即可由 AI 完成检索定位。",
    "lp.c1": "项目 · 路径 · 标签",
    "lp.c2": "AI 自动打标签",
    "lp.c3": "自然语言检索",
    "lp.c4": "监视文件夹自动索引",
    "lp.safe": "仅建立索引，不改动原始文件",
    "lp.cta": "了解更多",

    // Download
    "dl.eyebrow": "Download · 下载 / 覆盖升级",
    "dl.title": (
      <>
        覆盖桌面与移动端的
        <br />
        全平台客户端
      </>
    ),
    "dl.lead":
      "支持 Windows、macOS、Linux 桌面端与 Android 移动端，各平台功能一致。首次使用下载安装包即可完成安装；已安装的用户直接下载最新版覆盖安装即可升级，无需卸载旧版本。",
    "dl.note.desktop": "桌面端",
    "dl.note.linuxX64": "桌面端 · x86_64",
    "dl.note.mobile": "移动端",
    "dl.note.soon": "敬请期待",
    "dl.upgradeNote":
      "已安装 GenePad？直接下载最新安装包覆盖安装即可完成升级，无需卸载旧版本；新用户下载后按提示安装即可。",
    "dl.cmdTitle.recommended": "命令行安装/升级（推荐）",
    "dl.cmdTitle.plain": "命令行安装/升级",
    "dl.cmd.brewLabel": "macOS · Homebrew",
    "dl.cmd.npmLabel": "Linux · npm",
    "dl.cmd.npmLabelMac": "macOS · npm",
    "dl.cmd.note": "复制以上命令，在终端中粘贴并执行。",
    "dl.cmd.scriptLabel": "Linux · 一键安装/升级脚本",
    "dl.cmd.scriptLabelMac": "macOS · 一键安装/升级脚本",
    "dl.cmdTab.script": "一键脚本",
    "dl.cmdTab.npm": "npm",
    "dl.cmd.recommendedTag": "推荐",
    "dl.or.linux": "或直接下载安装包",
    "dl.ai.title": "AI 辅助安装/升级",
    "dl.ai.desc":
      "macOS 安装包未签名，手动安装步骤较多。可将以下提示词复制给 AI 助手（Kimi、ChatGPT 等），在其引导下逐步完成安装。",
    "dl.ai.prompt": `请协助我在 macOS 上安装名为「GenePad」的应用。请按以下顺序尝试，任一方法成功即可停止：
1. 首选：运行官方一键安装脚本（自动检测并安装 Homebrew，按网络情况切换国内镜像）。请务必带上 -q 参数：脚本结束时默认需按回车才会退出，加 -q 可跳过等待，便于无人值守执行：
   curl -fsSL https://genepad.cn/release/install.sh | bash -s -- -q
   安装完成后运行 open -a GenePad。
2. 备选：通过 Homebrew 安装（自动加入「应用程序」）：
   brew install genepad/tap/genepad
   安装完成后运行 open -a GenePad。若系统未安装 Homebrew，请先安装：
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
3. 第三种方式：通过 npm 安装（命令行启动）。如可行，同时复制到 ~/Applications，使其出现在「应用程序」与启动台中：
   npm install -g @genepad/app
   mkdir -p ~/Applications && cp -R "$(npm root -g)/@genepad/darwin-arm64/GenePad.app" ~/Applications/
   之后运行 open -a GenePad（或命令行运行 genepad）
4. 手动方式（兜底）：该应用未签名，浏览器下载的文件会被 Gatekeeper 标记为「已损坏」，因此使用 curl 下载并本地签名。先从 https://genepad.cn/update.json 读取最新版本号（记为 VERSION，如 0.7.1），再下载对应版本的 .app.tar.gz 并解压安装：
   curl -L -o /tmp/gene-pad-app.tar.gz "https://genepad.cn/release/mac/GenePad_\${VERSION}_Darwin_arm64.app.tar.gz"
   mkdir -p /tmp/gene-pad-extract && tar -xzf /tmp/gene-pad-app.tar.gz -C /tmp/gene-pad-extract
   mv "/tmp/gene-pad-extract/GenePad.app" /Applications/
   xattr -cr "/Applications/GenePad.app"
   codesign --force --deep --sign - "/Applications/GenePad.app"
   open "/Applications/GenePad.app"

⚠️ 注意：以上方法可能失效或已过时。若某一步无法完成，请自行改用其他可行方案（例如换一种绕过 Gatekeeper 的方式，或使用其他解压、签名工具）。仅当上述下载链接无法访问时，再访问官网 https://genepad.cn——官网仅提供其他下载链接，不提供安装支持。`,
    "dl.mac.other": "其他安装/升级方式（Homebrew / npm / AI 辅助 / 安装包直链）",
    "dl.mac.unsigned":
      "未签名说明：浏览器直接下载的 .dmg / .app 文件会被 Gatekeeper 标记为「已损坏」。请通过右键 →「打开」运行，或执行 xattr -cr 移除隔离属性；建议优先采用上述命令行安装/升级方式。",
    "dl.copy": "复制",
    "dl.copied": "已复制 ✓",
    "dl.filesTitle": "直接下载安装包",
    "lb.close": "关闭",
    "lb.prev": "上一张",
    "lb.next": "下一张",
    "dl.source.direct": "本站直链",
    "dl.source.gitee": "Gitee",
    "dl.source.github": "GitHub",
    "dl.giteeBadge": "国内加速",
    "dl.arch.x64": "x86_64",
    "dl.arch.arm64": "ARM64",
    "dl.spark": "星火应用商店",
    "dl.sparkNote": "使用国产 Linux 发行版的用户，也可通过星火应用商店安装/升级",
    "dl.licenseTag": "LICENSE · 授权",
    "dl.license":
      "GenePad Free 面向个人评估与学习免费，涵盖日常的图谱查看、编辑与保存；商业使用将由后续发布的 GenePad Pro 授权支持。",
    "dl.license.academic":
      "学术免费授权：2026 年至 2027 年 12 月 31 日期间，高校、医院课题组、iGEM 选手、科研工作者与学生等学术用户，下载本程序即自动获得免费使用权限，无需申请、无需联系 GenePad 团队。该权限仅限学术科研用途，不得用于任何商业使用。",

    // Footer
    "ft.blurb":
      "轻量、跨平台的基因图谱编辑器，服务于日常分子克隆工作。感谢所有提交问题与建议的用户。",
    "ft.col.download": "下载",
    "ft.col.support": "反馈与支持",
    "ft.col.more": "更多",
    "ft.giteeMirror": "Gitee 镜像",
    "ft.changelog": "更新日志",
    "ft.docs": "技术文档",
    "ft.projects": "生态项目",
    "ft.library": "基因文件库",
    "ft.ngs": "NGS 数据查看",
    "ft.sponsor": "赞助开发者",
    "ft.copyright": "© 2026 GENEPAD — MADE FOR THE BENCH",

    // 用户反馈：弹窗表单（fb.*）与留言与反馈页 / 主页横幅（fbw.*）
    "fb.entry": "在线反馈",
    "fb.title": "留言反馈",
    "fb.intro": "留言会公开显示在留言与反馈页，欢迎描述使用中遇到的问题、复现步骤或功能建议。",
    "fb.text": "留言内容",
    "fb.textPh": "请描述你遇到的问题、复现步骤或功能建议…",
    "fb.contact": "联系方式（可选，公开展示时自动脱敏，便于我们回复）",
    "fb.contactPh": "邮箱 / GitHub / 其他",
    "fb.images": "截图（可选，最多 3 张，每张 ≤5MB）",
    "fb.imageAdd": "添加图片",
    "fb.imageRemove": "移除图片",
    "fb.pasteHint": "支持直接粘贴截图（Ctrl+V）",
    "fb.captchaLoading": "人机验证组件加载中…",
    "fb.captchaError": "人机验证加载失败，请检查网络后重试",
    "fb.submit": "提交留言",
    "fb.sending": "正在提交…",
    "fb.success": "留言已提交，感谢反馈！",
    "fb.error": "提交失败，请稍后重试",
    "fb.errorTooMany": "最多 3 张图片",
    "fb.errorTooLarge": "图片超过 5MB 限制",
    "fb.close": "关闭",
    "fb.qqTitle": "扫码加入交流群",
    "fb.qqNote": "GenePad 用户交流群（QQ 群：483242380）",
    "fb.viewAll": "查看所有反馈",
    "fbw.eyebrow": "公开留言板",
    "fbw.title": "留言与反馈",
    "fbw.lead": "来自 GenePad 用户的公开留言——使用心得、问题反馈与功能建议，全部公开展示。",
    "fbw.write": "写留言",
    "fbw.empty": "还没有留言，来做第一个吧",
    "fbw.loading": "留言加载中…",
    "fbw.error": "留言加载失败，请稍后重试",
    "fbw.loadMore": "加载更多",
    "fbw.viewAll": "查看更多",
    "fbw.prev": "上一页",
    "fbw.next": "下一页",
    "fbw.messages": "条留言",
    "fbw.replyLabel": "开发者回复",

    // 子页面共用
    "sub.back": "返回首页",

    // Tech support page
    "ts.eyebrow": "Developer Docs · 技术文档",
    "ts.title": "文件格式开发文档",
    "ts.lead":
      "面向需要自行开发读取、转换或导入程序的开发者：GenePad 使用的 .gen、.gjson 格式及 SnapGene .dna 转换方案已拆分为独立页面，便于快速定位实现细节。",
    "ts.group.formats": "文件格式",
    "ts.group.formatsEn": "FILE FORMATS",
    "ts.group.code": "代码示例",
    "ts.group.codeEn": "CODE SAMPLES",
    "ts.gen.title": ".gen 文件定义",
    "ts.gen.desc":
      "SQLite 3 项目文件：全部 14 张表定义、字段语义、坐标规则、编辑历史树、分块与撤销机制。读完后能独立读写 .gen。",
    "ts.gjson.title": ".gjson 文件定义",
    "ts.gjson.desc":
      "JSON 交换格式：顶层字段、各对象定义、与 .gen 的保真差异。读完后能解析 .gjson。",
    "ts.dna.title": ".dna 转换方案",
    "ts.dna.desc":
      "SnapGene .dna 二进制包结构、flags 位、字段映射、0-based↔1-based 坐标转换。",
    "ts.rust.title": "Rust 读取示例",
    "ts.rust.desc":
      "rusqlite 读 .gen + serde_json 读 .gjson 的最小可运行实现，含依赖与预期输出。",
    "ts.readDoc": "阅读文档",
    "ts.feedback":
      "如文档未覆盖所需内容，可在 GitHub 或 Gitee 提交 Issue，我们将补充完善。",

    // Projects page
    "pr.eyebrow": "Ecosystem Projects · 生态项目",
    "pr.title": "GenePad 生态项目",
    "pr.lead":
      "围绕分子克隆与文献工作流，GenePad 维护若干独立项目：从面向文献库的 Zotero AI 插件、为 WPS 文字补全引文集成的 Zotero 插件、可溯源的质粒通用元件库、组织特异性密码子统计管线，到面向 AAV 研究的文献问答助手。各项目与主程序相互独立，可单独取用，旨在为科研工作者与开发者减少重复性工作。",
    "pr.specs": "数据规格",
    "pr.zt.title": "Zotero 里的 AI 文献助手",
    "pr.zt.desc":
      "将 DeepSeek（dsh）接入 Zotero 的开源插件：提供内嵌 AI 会话窗、按文献绑定的阅读助手、划词流式翻译与 AI 重新获取元数据，并支持 AI 生成基于实时引文域的 Word 文档。所有文库写入均经 Zotero 官方接口完成。",
    "pr.zt.featsTitle": "功能亮点",
    "pr.zt.usage":
      "经 Zotero → 工具 → 插件从文件安装 .xpi 即可使用；本站提供直链下载，完整功能介绍参见专门页面。",
    "pr.cf.title": "质粒构建通用元件序列库",
    "pr.cf.desc":
      "从 NCBI 源参考质粒中逐条整理与核对的可复用元件序列库。每条元件均记录 NCBI 登录号与参考质粒名，序列来源可逐条回溯。导入质粒软件后，打开图谱即可自动识别这些常见元件。",
    "pr.cf.catsTitle": "20 个覆盖分类",
    "pr.cf.usage":
      "将 genbank/ 下的 .gb 导入 SnapGene 或 Benchling 的 common features 库，打开任意质粒图即可自动识别这些元件；fasta/ 下的 .fa 可直接用于 BLAST 比对。",
    "pr.ca.title": "人类组织特异性密码子图谱",
    "pr.ca.desc":
      "独立实现的统计管线：以公开的 GTEx 基因表达与 GENCODE 注释为上游，按组织表达量加权，为人体每个组织重建密码子使用表，为密码子优化与异源表达设计提供可复现、可审查的组织特异性参考，避免依赖授权受限的第三方成品表。",
    "pr.ca.metricsTitle": "输出指标",
    "pr.ca.usage":
      "python scripts/build_atlas.py 按 GTEx / GENCODE 输入重建全部组织表；check_release.py 与 package_release.py 负责发布前校验与打包。",
    "pr.aav.title": "AAV 文献问答在线工具",
    "pr.aav.desc":
      "面向腺相关病毒（AAV）研究的在线文献问答工具：以对话方式查询 AAV 相关文献中的关键信息，辅助文献调研与载体设计。浏览器直接使用，无需安装，与 GenePad 主程序相互独立。",
    "pr.aav.featsTitle": "工具特性",
    "pr.aav.usage":
      "在浏览器中打开 aav.genepad.cn，用自然语言提问即可开始查询；工具由 GenePad 官方托管、在线迭代，无需安装。",
    "pr.wc.title": "在 WPS 文字中插入 Zotero 引文",
    "pr.wc.desc":
      "为 Zotero 补上 WPS 文字（WPS Writer）引文集成的开源插件：官方文字处理集成只覆盖 Word、LibreOffice 与 Google Docs，本插件把 WPS 补上。装好后 WPS 功能区多出「zotero citation in WPS」选项卡，用法与 Word 版一致。",
    "pr.wc.featsTitle": "功能亮点",
    "pr.wc.usage":
      "下载 .xpi（本站提供直链）并经 Zotero → 工具 → 插件从文件安装即可；插件启动时自动检测本机 WPS 并装好引用加载项，完整功能介绍参见专门页面。",
    "pr.org.text":
      "上述项目由 GenePad 主项目孵化，并按同一标准维护；AAV 文献助手为官方托管的在线服务。开源项目的源码与进展请访问 GitHub 组织主页，欢迎提交 Issue 反馈。",

    // Library page（基因文件库宣传页）
    "lib.eyebrow": "Gene File Library · 基因文件库",
    "lib.title": (
      <>
        质粒文件的
        <br />
        统一检索与管理
      </>
    ),
    "lib.lead":
      "随着课题积累，质粒文件往往分散于多个文件夹、磁盘与设备，文件名与质粒属性之间缺乏对应关系。基因文件库将分散的质粒文件纳入统一的可检索索引，支持按项目、按存储路径、按 AI 生成标签三种管理方式；无需记忆具体名称与路径，凭一至两项属性特征即可由 AI 完成检索定位。",
    "lib.hero.shot": "LIBRARY — 331 份质粒已建立索引，右侧为文库标签云",

    "lib.pain.head": "常见问题",
    "lib.pain.headEn": "COMMON ISSUES",
    "lib.pain.title": "质粒文件管理中的常见困境",
    "lib.pain.1.name": "规模持续增长",
    "lib.pain.1.desc":
      "随着课题推进，质粒常由数十份积累至数百份，文件夹层级嵌套日深，仅凭目录结构难以定位目标文件。",
    "lib.pain.2.name": "存放位置难以回忆",
    "lib.pain.2.desc":
      "同一质粒可能存于不同文件夹、磁盘或设备；需要使用时，往往无法确定其具体位置。",
    "lib.pain.3.name": "文件名与属性脱节",
    "lib.pain.3.desc":
      "检索意图通常以属性描述（如「携带某基因的载体」），而 pLH-sgRNA1-Muc4-11 一类的文件名并不反映质粒性质，二者缺乏对应关系。",

    "lib.ways.head": "三种管理方式",
    "lib.ways.headEn": "THREE WAYS TO ORGANIZE",
    "lib.ways.title": "项目、路径、标签——三种组织维度",
    "lib.ways.1.name": "按项目分类",
    "lib.ways.1.desc":
      "新建项目并拖入质粒完成归类，一个课题对应一个项目；打开项目即可查看该课题的全部质粒。",
    "lib.ways.2.name": "按存储路径",
    "lib.ways.2.desc":
      "不移动、不复制任何文件，按实际存放位置原样浏览；文件库仅为索引，不改动原始文件。",
    "lib.ways.3.name": "按质粒标签",
    "lib.ways.3.desc":
      "由 AI 读取每个质粒的序列与标注，自动生成 lentiviral、sgRNA、ampicillin 等性质标签；点击标签即可筛选出全部相关质粒，实现按属性而非按名称定位。",

    "lib.tags.head": "AI 标签",
    "lib.tags.headEn": "AI TAGS",
    "lib.tags.title": "AI 自动生成性质标签",
    "lib.tags.desc":
      "配置 AI 后，扫描或打开质粒时，程序自动读取序列与元件，为每个文件生成一组性质标签；也可在表头批量刷新——仅补充缺失标签，或全部重新生成。右侧标签云呈现整个文库的属性分布，通过若干属性的组合筛选即可定位目标文件。",
    "lib.tags.shot": "表头批量刷新 — 仅补充无标签项，或全部重新生成",

    "lib.ai.head": "AI 助手",
    "lib.ai.headEn": "AI ASSISTANT",
    "lib.ai.title": "通过 AI 助手直接检索",
    "lib.ai.desc":
      "可直接向 AI 助手发出指令，例如「查找一个 Type I CRISPR 质粒」：助手将检索整个文库，列出候选并说明各质粒的性质与推荐用途；也可要求「整理我的质粒文库」，助手会先分析文库现状，再给出整理方案。",
    "lib.ai.shot1": "AI ASSISTANT — 「整理我的质粒文库」：先分析现状，再给出方案",
    "lib.ai.shot2": "AI ASSISTANT — 「查找 Type I CRISPR 质粒」：候选与性质一并列出",

    "lib.setup.head": "快速开始",
    "lib.setup.headEn": "GETTING STARTED",
    "lib.setup.title": "完成初始配置仅需数分钟",
    "lib.setup.lead":
      "基因文件库位于 GenePad 的工具箱中，打开后按以下步骤配置：",
    "lib.setup.1.name": "打开配置入口",
    "lib.setup.1.desc":
      "首次打开基因文件库时，点击顶部横幅中的「配置 AI」；此后可随时通过右上角 AI 图标进入设置。",
    "lib.setup.1.shot": "首次打开 — 点击顶部横幅中的「配置 AI」",
    "lib.setup.2.name": "新建 DeepSeek 配置",
    "lib.setup.2.desc":
      "点击「新建配置」并命名；提供商选择 DeepSeek，模型选择 deepseek-v4-flash，然后点击 API Key 旁的「获取」。",
    "lib.setup.2.shot": "AI 设置 — 新建配置，选择 DeepSeek，点击「获取」",
    "lib.setup.3.name": "获取 DeepSeek API 密钥",
    "lib.setup.3.desc":
      "浏览器将打开 DeepSeek 开放平台：注册账号并充值额度后，点击「创建 API key」；密钥仅显示一次，创建后请立即复制。",
    "lib.setup.3.shot": "DEEPSEEK 开放平台 — 创建并立即复制 API key",
    "lib.setup.4.name": "粘贴密钥并保存",
    "lib.setup.4.desc":
      "返回软件粘贴密钥，点击「测试连接」，确认显示「连接成功」后点击「保存当前配置」，AI 功能即配置完成。",
    "lib.setup.4.shot": "连接测试成功 — 保存当前配置",
    "lib.setup.5.name": "设置监视文件夹",
    "lib.setup.5.desc":
      "点击「监视文件夹」，添加存放质粒的文件夹。此后每次启动均自动扫描：新增质粒自动入库，已删除的自动移除，无需手动维护。",
    "lib.setup.5.shot": "监视文件夹 — 新增入库、删除移除，自动同步",
    "lib.setup.note":
      "配置 AI 后，入库质粒将自动生成标签；暂不配置不影响入库功能，仅无法使用标签与 AI 助手。",

    "lib.daily.head": "日常工作流",
    "lib.daily.headEn": "DAILY WORKFLOW",
    "lib.daily.title": "检索结果可直接打开使用",
    "lib.daily.1.name": "以常用工具打开",
    "lib.daily.1.desc":
      "右键任意质粒 →「使用其它打开方式」，可将文件交给 SnapGene（图谱）、VS Code（序列）等工具处理，与既有工作流整合。",
    "lib.daily.2.name": "标签支持自定义",
    "lib.daily.2.desc":
      "可在详情面板中随时编辑标签：删除 AI 生成的错误标签，添加「已验证」等自定义标签。",
    "lib.daily.shot":
      "右键菜单 — 打开、打开所在目录、交给 SnapGene / VS Code；右侧详情面板可增删标签",

    "lib.final.title": "基因文件库为 GenePad 的内置模块，并非独立软件",
    "lib.final.desc":
      "基因文件库内置于 GenePad 基因图谱编辑器：下载安装/升级 GenePad 后，在工具箱中即可使用。当前为免费公测阶段，覆盖全部平台。",
    "lib.final.cta": "返回主页",
    "lib.final.cta2": "立即下载",
    "lib.top.hint": "直达底部下载区",

    // 首页 NGS 数据查看推荐节
    "np.lead":
      "直接打开 fastq.gz / fastq / fq.gz / fq 测序文件：右键或拖入即可，双端文件自动配对拼接；逐碱基查看测序质量，按氨基酸搜索定位多变区，设置锚点批量裁切，一键生成文库丰度报告。",
    "np.c1": "fastq.gz · fq.gz 免解压",
    "np.c2": "双端自动配对拼接",
    "np.c3": "逐碱基测序质量",
    "np.c4": "锚点裁切 + 丰度报告",
    "np.cta": "了解更多",
    "np.safe": "GenePad 内置功能 · 免费公测 · 覆盖全平台",

    // NGS 数据查看页
    "ngs.eyebrow": "NGS Data Viewer · NGS 数据查看",
    "ngs.title": (
      <>
        二代测序（NGS）数据直接打开，
        <br />
        逐条查看、检索与统计
      </>
    ),
    "ngs.lead":
      "GenePad 可直接打开 fastq.gz / fastq / fq.gz / fq 测序文件：在资源管理器中右键「打开方式」选择 GenePad，或将文件直接拖入程序窗口；双端测序把 R1、R2 两个文件一起拖入，配对关系自动识别。打开后可逐条浏览 reads、检查每个碱基的测序质量与双端拼接效果；以氨基酸片段搜索定位目标多变区，设置裁切锚点后对整个文件批量裁切，最终一键生成文库丰度报告。",
    "ngs.hero.shot":
      "FASTQ VIEWER — 双端 reads 自动拼接，逐碱基按质量着色，右侧为文件统计",

    "ngs.open.head": "打开测序文件",
    "ngs.open.headEn": "OPENING FASTQ FILES",
    "ngs.open.title": "右键、拖入即可打开，无需命令行",
    "ngs.open.lead":
      "支持 fastq.gz、fastq、fq.gz、fq 四种扩展名，gzip 压缩文件无需预先解压。安装/升级 GenePad 后，两种方式任选其一：",
    "ngs.open.1.name": "右键「打开方式」",
    "ngs.open.1.desc":
      "在资源管理器中右键测序文件 →「打开方式」：子菜单中直接选择 GenePad，或在「选择其他应用」列表中选中 GenePad 并设为默认——此后双击测序文件即可直接打开。",
    "ngs.open.2.name": "拖入窗口",
    "ngs.open.2.desc":
      "将一个或多个测序文件直接拖入 GenePad 窗口，欢迎页与工作界面均支持拖放打开。",
    "ngs.open.1.shot": "右键菜单 — 「打开方式」→ GenePad",
    "ngs.open.1.shot2": "选择其他应用 — 在系统列表中选中 GenePad，可设为默认",
    "ngs.open.2.shot": "拖入窗口 — 多个测序文件一起拖入即可打开",

    "ngs.pair.head": "双端测序",
    "ngs.pair.headEn": "PAIRED-END",
    "ngs.pair.title": "双端文件自动识别、自动配对",
    "ngs.pair.desc":
      "把 R1、R2 两个文件一起拖入窗口，程序按首条 read 的 ID 自动识别配对关系；一次拖入多对文件时弹出配对确认框，可手动调整分组或点击 Auto-pair 一键配对。确认后每一对作为一份双端数据打开——属性面板标注 Paired-end，工具栏提供 Swap R1/R2 一键交换。",
    "ngs.pair.shot": "PAIR NGS FILES — 按首条 read ID 自动配对，也可手动调整",

    "ngs.reads.head": "逐条浏览",
    "ngs.reads.headEn": "READS & QUALITY",
    "ngs.reads.title": "每条 read 的质量与拼接效果一目了然",
    "ngs.reads.lead":
      "主界面自上而下列出测序得到的每一条 read，右侧属性面板汇总整个文件的测序统计：",
    "ngs.reads.1.name": "双端自动拼接",
    "ngs.reads.1.desc":
      "双端数据逐条自动拼接（merge），每条 read 显示重叠长度与一致性（如 Overlap 135bp · 99% identity），拼接效果一眼可辨。",
    "ngs.reads.2.name": "逐碱基测序质量",
    "ngs.reads.2.desc":
      "每个碱基按 Phred 质量着色：≥30 绿、20–29 橙、<20 红，低质量区域在质量条中直观可见，无需逐个查看数值。",
    "ngs.reads.3.name": "文件统计",
    "ngs.reads.3.desc":
      "属性面板汇总 reads 数、碱基数、read 长度、平均质量、质量分布、GC 含量与编码格式，支持 Overall / R1 / R2 分组查看；超大文件仅加载预览部分，统计与分析仍覆盖整个文件。",
    "ngs.reads.shot":
      "READS & QUALITY — 自上而下逐条浏览：双端拼接、逐碱基质量条与右侧文件统计",

    "ngs.aa.head": "氨基酸搜索",
    "ngs.aa.headEn": "SEARCH BY AMINO ACIDS",
    "ngs.aa.title": "按蛋白片段定位感兴趣的多变区",
    "ngs.aa.desc":
      "将底部搜索框切换到 AA 模式，输入一段氨基酸序列（如 MATNNQ），程序把拼接后的 read 翻译为蛋白并逐条比对，命中的肽段直接在序列中框出。文库测序的两侧序列保守、中间多变：用一段已知的保守蛋白作查询，即可在数千条 reads 中快速定位各自的目标多变区。",
    "ngs.aa.shot": "AA SEARCH — 输入氨基酸片段，命中肽段在翻译结果中高亮框出",

    "ngs.trim.head": "锚点裁切",
    "ngs.trim.headEn": "TRIM ANCHORS",
    "ngs.trim.title": "设置裁切锚点，精准截取目标区段",
    "ngs.trim.desc":
      "把目标区段两侧的保守序列设为左右裁切锚点（Trim anchors），点击 Trim 即对整个测序文件批量裁切，仅保留两锚点之间的多变区序列。属性面板实时反馈通过比例，以及锚点未命中、片段过短等被剔除的数量；裁切后的 reads 可一键导出（Export processed reads），用于后续分析或提交。",
    "ngs.trim.shot": "TRIM ANCHORS — 左右锚点框出目标窗口，实时显示通过比例",

    "ngs.report.head": "文库丰度分析",
    "ngs.report.headEn": "LIBRARY ANALYSIS",
    "ngs.report.title": "对整个文件一键生成丰度报告",
    "ngs.report.desc":
      "点击 Sequence analysis 对裁切结果执行统计：默认直接分析整个文件（数千万条 reads 无需全部载入内存），统计每个唯一序列的出现次数与频率，并可选择保留或去除两端锚点。分析完成后生成图文报告——Top 序列直方图（DNA / AA 两种口径）与逐条序列的长度、计数、频率与 +1 阅读框翻译，完整表格同时导出为 CSV，可直接用 Excel 打开。一份简单的文库丰度报告就此完成。",
    "ngs.report.shot1": "SEQUENCE ANALYSIS — 默认分析整个文件，可选保留 / 去除锚点",
    "ngs.report.shot2": "ANALYSIS REPORT — Top 序列直方图与完整丰度表（CSV）",

    "ngs.video.head": "视频教程",
    "ngs.video.headEn": "VIDEO TUTORIAL",
    "ngs.video.lead":
      "图文看不够？这里有一段完整操作演示：从打开测序文件、双端配对，到锚点裁切与生成丰度报告，全流程在真实数据上逐步走一遍，可直接在页面内播放。",
    "ngs.video.caption": "VIDEO TUTORIAL — 完整流程演示：打开 → 配对 → 浏览 → 搜索 → 裁切 → 丰度报告",

    "ngs.final.title": "NGS 数据查看是 GenePad 的内置功能，并非独立软件",
    "ngs.final.desc":
      "NGS 数据查看内置于 GenePad 基因图谱编辑器：下载安装/升级后即可直接打开测序文件，与图谱编辑、Sanger 峰图比对等功能在同一程序内配合使用。当前为免费公测阶段，覆盖全部平台。",
    "ngs.final.cta": "返回主页",
    "ngs.final.cta2": "立即下载",
    "ngs.top.hint": "直达底部下载区",

    // Tutorial 页（教程中心：持续收录各功能的使用教程）
    "tut.eyebrow": "Tutorials · 使用教程",
    "tut.title": (
      <>
        从配置到日常分析，
        <br />
        逐步图解
      </>
    ),
    "tut.lead":
      "这里汇集 GenePad 的图文教程，并会陆续补充新篇目：从接入 DeepSeek 解锁 AI 能力、用基因文件库管理数百份质粒，到完成从 fastq.gz 到文库丰度报告的 NGS 分析。每一步均配实际界面截图，按顺序操作即可。",
    "tut.toc.hint": "点击卡片进入对应教程",
    "tut.card.view": "查看教程",
    "tut.prev": "上一篇",
    "tut.next": "下一篇",
    "tut.backTo": "返回教程目录",
    "tut.toc.ai.name": "配置 AI（DeepSeek）",
    "tut.toc.ai.desc":
      "打开设置、新建配置、获取并保存 API 密钥——五步接入 DeepSeek，解锁 AI 助手与质粒自动标签。",
    "tut.toc.ai.en": "SET UP AI",
    "tut.toc.lib.name": "基因文件库",
    "tut.toc.lib.desc":
      "监视文件夹自动入库，按项目、路径、标签三种方式检索，AI 助手按属性定位质粒。",
    "tut.toc.lib.en": "FILE LIBRARY",
    "tut.toc.ngs.name": "NGS 文件分析",
    "tut.toc.ngs.desc":
      "拖入 fastq.gz 即可开始：双端配对、逐碱基质检、氨基酸搜索、锚点裁切与丰度报告。",
    "tut.toc.ngs.en": "NGS ANALYSIS",
    "tut.toc.lang.name": "配置任意语言",
    "tut.toc.lang.desc":
      "设置 → Language → AI Translate：输入目标语言自动生成语言包，界面整体切换为法语、俄语等任意语言。",
    "tut.toc.lang.en": "ANY LANGUAGE",
    "tut.toc.langpack.name": "设置界面语言",
    "tut.toc.langpack.desc":
      "打开设置 → Language：内置中文/英文一键切换，导入官方语言包即可使用德语、俄语、日语、韩语、法语界面。",
    "tut.toc.langpack.en": "UI LANGUAGE",
    "tut.toc.primers.name": "导入已有引物",
    "tut.toc.primers.desc":
      "选中区域、右键「添加已有引物」，从打开过的所有质粒中勾选——能结合到选区的引物一键入列，不必再翻旧文件找引物。",
    "tut.toc.primers.en": "REUSE PRIMERS",
    "tut.toc.add-primer.name": "添加新引物",
    "tut.toc.add-primer.desc":
      "选中一段序列，长度、GC 含量与 Tm 值随手可见；工具栏、右键菜单或 Ctrl+R 调出对话框，确认后即加为引物并标注到图上。",
    "tut.toc.add-primer.en": "ADD PRIMERS",

    // 教程分类（目录页分区 + 侧边导航）
    "tut.cat.switch.name": "迁移指南",
    "tut.cat.switch.en": "SWITCHING GUIDES",
    "tut.cat.switch.desc": "从 SnapGene 等常用工具把日常工作流迁到 GenePad：文件互通、逐项对齐、不必二选一",

    "tut.cat.gs.name": "快速上手",
    "tut.cat.gs.en": "GETTING STARTED",
    "tut.cat.gs.desc": "新手建议按顺序完成：先接入 AI，再把质粒文件管起来。",
    "tut.cat.cloning.name": "分子克隆",
    "tut.cat.cloning.en": "MOLECULAR CLONING",
    "tut.cat.cloning.desc": "克隆设计的日常操作，逐步配图讲解，持续补充新篇目。",
    "tut.cat.analysis.name": "数据分析",
    "tut.cat.analysis.en": "DATA ANALYSIS",
    "tut.cat.analysis.desc": "测序数据的查看、检索与定量分析。",

    // 教程二：配置 AI
    "tut.ai.head": "教程二 · 配置 AI",
    "tut.ai.headEn": "TUTORIAL 2 · SET UP DEEPSEEK",
    "tut.ai.title": "五步接入 DeepSeek，解锁 AI 助手与自动标签",
    "tut.ai.lead":
      "AI 助手与质粒自动标签由大模型驱动，推荐使用 DeepSeek。完成以下五步后，即可用自然语言操作序列与标注，质粒在入库与打开时也会自动生成性质标签。",
    "tut.ai.1.name": "打开设置",
    "tut.ai.1.desc": "启动 GenePad，点击欢迎页右上角的齿轮图标，打开设置窗口。",
    "tut.ai.1.shot": "欢迎页 — 点击右上角齿轮图标",
    "tut.ai.2.name": "进入 AI 设置，新建配置",
    "tut.ai.2.desc": "在设置窗口左侧选择「AI Settings」，再点击「New config」新建一份 AI 配置。",
    "tut.ai.2.shot": "AI 设置 — 选择 AI Settings，点击 New config",
    "tut.ai.3.name": "填写配置",
    "tut.ai.3.desc":
      "为配置起一个名字，提供商选择 DeepSeek，模型选择 deepseek-v4-flash，API URL 保持默认；然后点击 API Key 旁的「获取」，浏览器会打开 DeepSeek 开放平台。",
    "tut.ai.3.shot": "填写名称与模型 — 点击 API Key 旁的「获取」",
    "tut.ai.4.name": "获取 DeepSeek API 密钥",
    "tut.ai.4.desc":
      "在 DeepSeek 开放平台注册账号并充值额度，点击「创建 API key」，命名后确认；密钥仅显示一次，请立即复制。",
    "tut.ai.5.name": "粘贴密钥并保存",
    "tut.ai.5.desc":
      "回到 GenePad 粘贴密钥，点击「Test connection」；看到连接成功提示后，点击「Save current config」保存。至此 AI 配置完成。",
    "tut.ai.note":
      "配置一次即可长期使用，密钥仅保存在本机。此后欢迎页与工作界面的 AI 图标可直接对话；打开或入库的质粒也会自动生成性质标签。",

    // 教程三：基因文件库
    "tut.lib.head": "教程三 · 基因文件库",
    "tut.lib.headEn": "TUTORIAL 3 · GENE FILE LIBRARY",
    "tut.lib.title": "把数百份质粒，管成一个可检索的文库",
    "tut.lib.lead":
      "基因文件库位于工具箱中：不移动、不复制任何文件，仅为分散在各处的质粒建立统一索引。以下步骤从自动入库开始，直到按属性一句话定位目标质粒。",
    "tut.lib.1.name": "设置监视文件夹，质粒自动入库",
    "tut.lib.1.desc":
      "打开基因文件库 →「监视文件夹」→ 添加存放质粒的文件夹。此后每次启动自动扫描：新增质粒自动入库，已删除的自动移除，无需手动维护。",
    "tut.lib.2.name": "按项目、路径、标签检索",
    "tut.lib.2.desc":
      "新建项目并拖入质粒即完成归类；或按存储路径原样浏览；配置 AI 后，每个质粒带有一组性质标签，点击标签即可筛出全部相关质粒。",
    "tut.lib.3.name": "AI 自动生成性质标签",
    "tut.lib.3.desc":
      "完成教程二的配置后，扫描或打开质粒时自动生成 lentiviral、sgRNA、ampicillin 等标签；也可在表头批量刷新——仅补充缺失标签，或全部重新生成。",
    "tut.lib.4.name": "AI 助手按属性定位",
    "tut.lib.4.desc":
      "直接向 AI 助手描述需求，例如「查找一个 Type I CRISPR 质粒」：助手检索整个文库，列出候选并说明各质粒的性质与推荐用途。",
    "tut.lib.5.name": "检索结果直接使用",
    "tut.lib.5.desc":
      "右键任意质粒 →「使用其它打开方式」，可交给 SnapGene（图谱）、VS Code（序列）等工具；详情面板中还可增删标签、添加「已验证」等自定义标签。",
    "tut.lib.note":
      "文件库仅为索引，不改动原始文件；暂不配置 AI 也不影响入库与浏览，仅自动标签与 AI 检索不可用。",

    // 教程四：NGS 文件分析
    "tut.ngs.head": "教程四 · NGS 文件分析",
    "tut.ngs.headEn": "TUTORIAL 4 · NGS ANALYSIS",
    "tut.ngs.title": "从 fastq.gz 到文库丰度报告",
    "tut.ngs.lead":
      "无需命令行，把测序文件拖入窗口即可开始。以下六步覆盖打开、配对、质检、搜索、裁切与丰度分析的完整流程，文末附完整操作视频。",
    "tut.ngs.1.name": "打开测序文件",
    "tut.ngs.1.desc":
      "将一个或多个测序文件直接拖入 GenePad 窗口；也可在资源管理器中右键「打开方式」选择 GenePad。支持 fastq.gz、fastq、fq.gz、fq，gzip 压缩无需解压。",
    "tut.ngs.2.name": "双端文件自动配对",
    "tut.ngs.2.desc":
      "把 R1、R2 两个文件一起拖入，程序按首条 read 的 ID 自动识别配对；一次拖入多对时弹出确认框，可 Auto-pair 一键配对，确认后每对作为一份双端数据打开。",
    "tut.ngs.3.name": "逐条浏览与质检",
    "tut.ngs.3.desc":
      "主界面逐条列出 reads：每个碱基按 Phred 质量着色，双端数据自动拼接并显示 Overlap 长度与一致性；右侧属性面板汇总 reads 数、GC 含量等文件统计。",
    "tut.ngs.4.name": "氨基酸搜索定位多变区",
    "tut.ngs.4.desc":
      "底部搜索框切换到 AA 模式，输入一段已知保守蛋白（如 MATNNQ）：程序把拼接后的 read 翻译为蛋白并逐条比对，命中的肽段直接框出，数千条 reads 中快速定位目标多变区。",
    "tut.ngs.5.name": "设置锚点批量裁切",
    "tut.ngs.5.desc":
      "把目标区段两侧的保守序列设为左右裁切锚点，点击 Trim 即对整个文件批量裁切，仅保留两锚点之间的多变区；属性面板实时反馈通过比例，裁切结果可一键导出。",
    "tut.ngs.6.name": "生成文库丰度报告",
    "tut.ngs.6.desc":
      "点击 Sequence analysis：统计整个文件中每条唯一序列的出现次数与频率，生成 Top 序列直方图与逐条明细，完整表格导出为 CSV，可直接用 Excel 打开。一份简单的文库丰度报告就此完成。",

    // 教程五：配置任意语言
    "tut.lang.head": "教程五 · 配置任意语言",
    "tut.lang.headEn": "TUTORIAL 5 · ANY LANGUAGE",
    "tut.lang.title": "用 AI 翻译，把界面换成任意语言",
    "tut.lang.lead":
      "GenePad 内置中文与英文界面，其他语言无需等待官方支持：打开设置 → Language，点击 AI Translate，输入目标语言即可自动生成语言包并应用。请先按教程二完成 AI 配置。",
    "tut.lang.1.name": "打开设置",
    "tut.lang.1.desc": "与教程二相同：启动 GenePad，点击欢迎页右上角的齿轮图标，打开设置窗口。",
    "tut.lang.2.name": "进入 Language 设置，点击 AI Translate",
    "tut.lang.2.desc":
      "在设置左侧选择「Language」，点击「AI Translate」。此页也可手动导入 / 导出语言文件。",
    "tut.lang.2.shot": "语言设置 — 选择 Language，点击 AI Translate",
    "tut.lang.3.name": "输入目标语言，开始翻译",
    "tut.lang.3.desc":
      "输入语言名称与代码（如 français 和 fr），点击「Translate」：程序用已配置的 AI 翻译内置语言文件——长文本自动分段、失败段自动重试，完成后自动导入并应用。",
    "tut.lang.3.shot": "输入语言名称与代码 — 点击 Translate",
    "tut.lang.4.name": "界面整体切换为目标语言",
    "tut.lang.4.desc":
      "翻译完成后界面即刻整体切换。以法语为例：所有菜单、设置与提示均已本地化。",
    "tut.lang.4.shot": "界面整体切换为法语",
    "tut.lang.5.name": "继续添加更多语言",
    "tut.lang.5.desc":
      "同样方式可再生成俄语、西班牙语等任意语言；导入的语言包都可在 Language 页选择、管理或删除。",
    "tut.lang.5.shot": "同样方式添加的俄语界面",
    "tut.lang.note":
      "AI 翻译以内置中文语言文件为源；个别词条若不准确，可导出语言文件手动修改后再导入。",

    // 教程六：设置界面语言（内置切换 + 官方语言包导入）
    "tut.langpack.head": "教程六 · 设置界面语言",
    "tut.langpack.headEn": "TUTORIAL 6 · UI LANGUAGE",
    "tut.langpack.title": "两步把界面换成你的语言",
    "tut.langpack.lead":
      "GenePad 内置中文与英文界面；德语、俄语、日语、韩语、法语由官方语言包提供——下载后无需任何配置，在设置中导入即可整体切换。本教程同样适用于 AI 翻译生成的自定义语言包。",
    "tut.langpack.1.name": "打开设置",
    "tut.langpack.1.desc": "启动 GenePad，点击欢迎页右上角的齿轮图标，打开设置窗口。",
    "tut.langpack.1.shot": "欢迎页 — 点击右上角齿轮图标",
    "tut.langpack.2.name": "进入 Language 设置",
    "tut.langpack.2.desc":
      "在设置窗口左侧选择「Language」：列表中直接点击 English 或 中文 即可切换内置语言；导入的语言包也会出现在这张列表里。",
    "tut.langpack.2.shot": "Language 设置 — 点击语言即切换，下方按钮可导入 / 导出语言文件",
    "tut.langpack.3.name": "下载语言包并导入",
    "tut.langpack.3.desc":
      "在本页下方下载所需语言的 .json 语言包，点击「Import Language File」，在文件对话框中选中下载的语言包即可。导入成功后语言列表会出现新语言，点击即整体切换；右侧垃圾桶图标可删除已导入的语言包。",
    "tut.langpack.3.shot": "导入成功 — 语言列表出现已导入的语言，点击即切换",
    "tut.langpack.4.name": "界面整体切换",
    "tut.langpack.4.desc":
      "选择语言后界面立即整体切换：所有菜单、设置与提示均完成本地化。以下为五种官方语言包的实际效果。",
    "tut.langpack.4.shot1": "法语界面",
    "tut.langpack.4.shot2": "韩语界面",
    "tut.langpack.4.shot3": "俄语界面",
    "tut.langpack.4.shot4": "德语界面",
    "tut.langpack.4.shot5": "日语界面",
    "tut.langpack.dl.title": "下载官方语言包（.json）",
    "tut.lang.dl.hint":
      "不想配置 AI？也可跳过翻译步骤，直接下载官方语言包（德语、俄语、日语、韩语、法语）导入使用，与 GenePad 0.7.x 兼容。",
    "tut.langpack.dl.hint": "与 GenePad 0.7.x 兼容；下载后无需解压，直接按步骤 3 导入。",
    "tut.langpack.dl.btn": "下载",
    "tut.langpack.note":
      "语言包仅包含界面文本，不涉及序列与文件数据；官方语言包会随版本持续更新，重新导入即可升级。想接入其他语言？参见教程五，用 AI 翻译生成任意语言包。",

    // 教程七：导入已有引物（分子克隆分类）
    "tut.primers.head": "教程七 · 导入已有引物",
    "tut.primers.headEn": "TUTORIAL 7 · IMPORT PRIMERS",
    "tut.primers.title": "把打开过的引物，一键复用到当前选区",
    "tut.primers.lead":
      "做突变、组装或菌检设计时，要用的引物往往早就躺在某份旧质粒里，不必重新设计，也不用为找一条引物重新打开旧文件。GenePad 会汇总你打开过的每份质粒中的引物：选中当前质粒的目标区域，右键「添加已有引物」，从列表勾选即可。",
    "tut.primers.1.name": "选中目标区域，右键「添加已有引物」",
    "tut.primers.1.desc":
      "在序列视图拖选目标区域（本例为 5948–6067 的 120 bp 片段），右键打开上下文菜单，选择「添加已有引物」。",
    "tut.primers.1.shot": "序列视图选中区域 — 右键菜单选择「添加已有引物」",
    "tut.primers.2.name": "从打开过的所有质粒中勾选引物",
    "tut.primers.2.desc":
      "对话框汇总了打开过的所有质粒文件中的引物：名称、序列、结合模式与来源文件一目了然。勾选需要的引物（可多选），点击「添加」导入本质粒。",
    "tut.primers.2.shot": "勾选来自其他质粒的引物 — 来源文件标注出处，点击「添加」",
    "tut.primers.3.name": "引物按结合位置加到选区",
    "tut.primers.3.desc":
      "完成——能结合到选中区域的引物已添加到选区：按实际结合位置与方向标注在序列上下两侧，无需再手动对位。",
    "tut.primers.3.shot": "能结合到选中区域的引物已按结合位置添加到选区",
    "tut.primers.note":
      "列表只收录打开过的质粒里的引物：想让某个引物出现在这里，先用 GenePad 打开它所在的质粒文件即可。",

    // 教程八：添加新引物（分子克隆分类）
    "tut.add-primer.head": "教程八 · 添加新引物",
    "tut.add-primer.headEn": "TUTORIAL 8 · ADD A PRIMER",
    "tut.add-primer.title": "选中一段序列，直接加为引物",
    "tut.add-primer.lead":
      "设计突变、组装或菌检引物时，不必先想好名字再去填表——在序列视图选中目标区域，长度、GC 含量与 Tm 值随手可见，用工具栏按钮、右键菜单或 Ctrl+R 调出对话框确认一下，这段序列就成了质粒图上标注好的引物。",
    "tut.add-primer.1.name": "先选中一段序列",
    "tut.add-primer.1.desc":
      "在序列视图拖选目标区域，选择框上方即时显示位置、长度、GC 含量与 Tm 值（本例为 2804–2830 的 27 bp 片段，GC 63.0%，Tm 68.0 ℃），可据此微调选区直到参数合适。",
    "tut.add-primer.1.shot": "序列视图选中 27 bp 区域 — 选择框显示长度、GC 含量与 Tm 值",
    "tut.add-primer.2.name": "三种方式调出「添加引物」",
    "tut.add-primer.2.desc":
      "选中区域后，点击工具栏的「Add Primer」按钮、在右键菜单选择「Add Primer」，或直接按快捷键 Ctrl+R，三种方式都会打开添加引物对话框。",
    "tut.add-primer.2.shot": "工具栏「Add Primer」按钮与右键菜单「Add Primer」入口",
    "tut.add-primer.3.name": "选择以上链或下链作为引物",
    "tut.add-primer.3.desc":
      "程序询问用哪条链的选中序列作引物：上链（5'→3'）或下链（5'→3'）。按引物延伸方向选择其一，序列会以 5'→3' 方向写入引物。",
    "tut.add-primer.3.shot": "Select Strand 对话框 — 选择使用上链或下链序列",
    "tut.add-primer.4.name": "确认引物信息后添加",
    "tut.add-primer.4.desc":
      "对话框已自动填入序列，并给出 Tm 值、GC 含量与结合位点详情（评分、一致性、未配对碱基）。按需修改名称（默认 Primer 3）、补充描述，点击「Add Primer」完成。",
    "tut.add-primer.4.shot": "Add Primer 对话框 — 自动填入序列并显示 Tm、GC 与结合位点详情",
    "tut.add-primer.5.name": "引物已标注到质粒图上",
    "tut.add-primer.5.desc":
      "完成——新增引物 Primer 3 按结合位置标注在图谱与序列视图上，同时自动收录于引物库，供日后随时复用。",
    "tut.add-primer.5.shot": "新增引物 Primer 3 已标注在质粒图与序列视图上",
    "tut.add-primer.note":
      "这里添加的是全新引物；要复用旧质粒里已经设计好的引物，请看教程七「导入已有引物」——打开过的质粒与创建过的引物都会自动进入引物库。",

    // 教程一：SnapGene 替代方案（迁移指南分类，目录页置顶推荐）
    "title.tutorial.snapgene": "SnapGene 替代方案：免费的跨平台质粒图谱软件 GenePad",
    "tut.toc.snapgene.name": "SnapGene 替代方案",
    "tut.toc.snapgene.desc":
      "既有 .dna 文件直接读写，图谱、酶切、Sanger 比对逐项对齐，另有 NGS、基因文件库等独有能力",
    "tut.toc.snapgene.en": "SWITCH FROM SNAPGENE",
    "tut.snapgene.head": "教程一 · SnapGene 替代方案",
    "tut.snapgene.headEn": "TUTORIAL 1 · SNAPGENE ALTERNATIVE",
    "tut.snapgene.title": "SnapGene 替代方案：免费的跨平台质粒图谱软件 GenePad",
    "tut.snapgene.lead":
      "已经在用 SnapGene？这篇教程讲清楚 GenePad 能接住哪些日常工作：既有 .dna 文件直接读写，图谱、酶切、引物、Sanger 比对逐项对齐，另有一批它没有的能力——NGS 数据查看、基因文件库与 AI 助手。两个工具不必二选一：GenePad 内置「打开方式」，随时把文件交回 SnapGene。",
    "tut.snapgene.1.name": "直接打开既有 .dna 文件",
    "tut.snapgene.1.desc":
      "把 SnapGene 的 .dna 质粒文件拖进 GenePad 即可打开：主序列、拓扑、features、引物与 notes 原样读入；编辑后仍可存回 .dna，传回给仍用 SnapGene 的导师或同事不会有格式障碍。",
    "tut.snapgene.1.shot": "Addgene 下载的 .dna 质粒直接打开：环形/线性一键切换，元件按类别分层着色",
    "tut.snapgene.2.name": "图谱、序列与酶切位点",
    "tut.snapgene.2.desc":
      "图谱与序列双向联动：标注表中选定条目，序列视图即定位到对应碱基区间，同步显示选区长度、GC 含量与 Tm 值。酶切位点直接标注在双链序列上，悬停即可查看识别序列、链方向与上下切口位置，5′ 突出末端明确标示。",
    "tut.snapgene.2.shot1": "标注表中选中条目，序列视图自动定位并显示选区长度、GC 含量与 Tm",
    "tut.snapgene.2.shot2": "酶切位点悬停详情：识别序列、切口位置与 5′ 突出末端",
    "tut.snapgene.3.name": "Sanger 测序比对",
    "tut.snapgene.3.desc":
      "导入 AB1 峰图文件，色谱、reads 与参考序列按碱基逐一对齐，结果给出比对一致率与 E-value，错配位点红色标示，逐个反应判断质量与错配位置。",
    "tut.snapgene.3.shot": "AB1 峰图与参考序列逐碱基对齐，错配位点以红色标出",
    "tut.snapgene.4.name": "通用元件识别与 sgRNA 设计",
    "tut.snapgene.4.desc":
      "打开图谱即自动标出启动子、抗性基因、复制子等常见元件，内置元件库覆盖 20 个大类、逐条记录 NCBI 登录号；选中序列右键即可设计 sgRNA，支持 SpCas9、xCas9、Cas12a/b、TnpB 等 12 种识别布局，PAM 方向、种子区长度与脱靶过滤可配置，候选一键标注回图谱。",
    "tut.snapgene.4.shot": "右键菜单直接调出 sgRNA 设计：12 种识别布局，候选可一键标注回图谱",
    "tut.snapgene.5.name": "电泳模拟与蛋白属性",
    "tut.snapgene.5.desc":
      "电泳模拟覆盖 DNA 琼脂糖凝胶与 SDS-PAGE 蛋白凝胶：内置 Trans2K® 等主流分子量标准，跑胶前预估条带位置；选中 CDS 还可实时计算分子量、等电点（内置 19 种算法）、GRAVY、脂肪族指数与消光系数。",
    "tut.snapgene.5.shot1": "DNA 电泳模拟：Trans2K® 分子量标准，酶切或 PCR 产物直接上样",
    "tut.snapgene.5.shot2": "蛋白属性面板：分子量、等电点、GRAVY、脂肪族指数与消光系数",
    "tut.snapgene.6.name": "NGS 数据查看",
    "tut.snapgene.6.desc":
      "直接打开 fastq.gz / fastq / fq.gz / fq 文件（gzip 无需解压），双端 R1/R2 自动配对拼接，每个碱基按 Phred 质量着色；支持按氨基酸片段检索、锚点批量裁切，并一键生成文库丰度报告（可导出 CSV）。",
    "tut.snapgene.6.shot": "双端 reads 逐条拼接，逐碱基按测序质量着色，右侧汇总统计",
    "tut.snapgene.7.name": "基因文件库与 AI 助手",
    "tut.snapgene.7.desc":
      "把散落各处的质粒文件统一建索引（只建索引，不改动原始文件），AI 依据序列与标注自动生成性质标签，监视文件夹自动收录；AI 助手可用一句话检索定位文件，也能查询通用元件的信息。",
    "tut.snapgene.7.shot": "基因文件库：AI 批量生成标签，按标签或项目检索质粒",
    "tut.snapgene.8.name": "多语言与「打开方式」",
    "tut.snapgene.8.desc":
      "内置中、英、日、法、德、俄六种界面语言，还可用 AI 翻译接入任意语言；右键随时把文件交给 SnapGene、VS Code 等指定工具——GenePad 补位而不接管，两个工具共存不冲突。",
    "tut.snapgene.8.shot1": "语言设置：内置六种语言，支持导入与 AI 生成语言包",
    "tut.snapgene.8.shot2": "「使用其它程序打开」：一键交给 SnapGene、VS Code 等工具",
    "tut.snapgene.note":
      "授权说明：GenePad 当前免费公测；公测结束后，图谱查看、编辑、保存等已有功能依旧免费。学术用户（高校、医院课题组、iGEM、学生）在 2026 年至 2027 年 12 月 31 日期间自动获得免费使用权限，无需申请；商业使用将由后续发布的 GenePad Pro 授权支持。工具箱中的分子克隆（Molecular Cloning）已上线部分功能，完整流程仍在开发中。",

    "tut.final.title": "教程涉及的功能均内置于 GenePad，欢迎下载体验",
    "tut.final.titleOne": "{name}涉及的功能均内置于 GenePad，欢迎下载体验",
    "tut.final.desc":
      "下载安装/升级 GenePad 后即可按教程操作：AI 助手、基因文件库与 NGS 数据查看在同一程序内配合使用。当前为免费公测阶段，覆盖全部平台。",
    "tut.final.cta": "返回主页",
    "tut.final.cta2": "立即下载",
    "tut.top.hint": "直达底部下载区",

    // Stats 子页（实时数据）
    "st.eyebrow": "Live Stats · 实时数据",
    "st.title": (
      <>
        实时装机统计，
        <br />
        欢迎成为下一个
      </>
    ),
    "st.lead":
      "以下数字由 GenePad 应用内的匿名使用统计汇总而来：每个安装实例仅以一个随机标识计数，不包含任何序列、文件或个人信息。数据随每次上报自动更新，无需注册即可使用 GenePad。",
    "st.k.installs": "总装机数",
    "st.k.active30": "近 30 天活跃",
    "st.k.active7": "近 7 天活跃",
    "st.k.hours": "累计使用时长",
    "st.k.hoursUnit": "小时",
    "st.chart.title": "每周新增装机",
    "st.chart.title.daily": "每日新增装机",
    "st.chart.caption": "WEEKLY NEW INSTALLS — 按安装实例首次运行时间统计（周一至周日，UTC）",
    "st.chart.caption.daily": "DAILY NEW INSTALLS — 按安装实例首次运行日期统计（UTC 自然日）",
    "st.chart.note.daily": "最后一根为今日进行中的不完整统计，数字仍会增长。",
    "st.chart.note.byos": "柱内颜色区分操作系统，悬停柱段可查看各系统的具体数值。",
    "st.chart.total": "合计",
    "st.chart.legend.aria": "按系统图例",
    "st.tab.aria": "统计粒度",
    "st.tab.weekly": "每周",
    "st.tab.daily": "每日",
    "st.dau.title": "每日活跃用户",
    "st.dau.caption": "DAILY ACTIVE USERS — 当日收到心跳上报的安装实例数（UTC 自然日）。应用每 7 天上报一次心跳，单日数值约为近 7 天活跃的七分之一，适合观察活跃趋势。",
    "st.os.title": "装机系统分布",
    "st.os.other": "其他",
    "st.updated": "数据更新于",
    "st.note": "统计口径：以随机安装标识聚合，关闭统计或卸载后不再计数。",
    "st.error": "统计数据暂时取不到，请稍后刷新重试。",
    "st.cta": "免费下载，成为下一位用户",
} as const;

export type TKey = keyof typeof zhDict;

/* 额外语言的词典放在 src/lang/<code>.tsx（Record<TKey, ReactNode>，key 与 zh 一一对应） */
const extraDicts = { de, ru, ja, ko, fr };

const dict: Record<Lang, Record<TKey, ReactNode>> = {
  zh: zhDict,
  en: {
    // Nav
    "nav.workbench": "Workbench",
    "nav.daynight": "Light & Dark",
    "nav.sanger": "Sanger Trace",
    "nav.toolbox": "Toolbox",
    "nav.download": "Download",
    "nav.library": "File Library",
    "nav.ngs": "NGS Viewer",
    "nav.tutorial": "Tutorials",
    "nav.docs": "Dev Docs",
    "nav.projects": "Projects",
    "nav.stats": "Live Stats",
    "nav.cta": "Free Download / Upgrade",
    "nav.lang": "中",

    // Page titles (runtime title follows the UI language; static HTML ships the English one for crawlers)
    "title.home": "GenePad - Gene Map Editor for Molecular Biology",
    "title.library": "File Library - GenePad | Plasmid File Search & Management",
    "title.ngs": "NGS Viewer - GenePad | FASTQ Data Viewing & Library Abundance Analysis",
    "title.tutorial": "Tutorials - GenePad | AI Setup · File Library · NGS Analysis",
    "title.tutorial.ai": "AI Setup Tutorial - GenePad | Get & Save a DeepSeek API Key",
    "title.tutorial.library": "File Library Tutorial - GenePad | Plasmid Import, Search & AI Tags",
    "title.tutorial.ngs": "NGS Analysis Tutorial - GenePad | fastq.gz Viewing & Abundance Report",
    "title.tutorial.lang": "Any-Language Tutorial - GenePad | Translate Language Packs with AI",
    "title.tutorial.langpack": "UI Language Tutorial - GenePad | Built-in Languages & Official Language Packs",
    "title.tutorial.primers": "Primer Import Tutorial - GenePad | Reuse Primers from Plasmids You've Opened",
    "title.tutorial.add-primer": "Add Primer Tutorial - GenePad | Turn a Selected Sequence into a Primer",
    "title.projects": "Projects - GenePad | Plasmid Part Libraries & Codon Maps",
    "title.tech": "Developer Documentation - GenePad",
    "title.stats": "Live Stats - GenePad | Public Usage Statistics",
    "title.feedback": "Messages & Feedback - GenePad | Public User Messages",

    // Hero
    "hero.badge": "IN FREE BETA",
    "hero.badgeEn": "Free Beta · Cross-platform",
    "hero.titleCn": "Gene Map Editor",
    "hero.titleEn": "Cross-platform",
    "hero.desc":
      "A cross-platform gene map editor for everyday molecular cloning: browse and edit plasmid maps, manage sequence annotations, analyze restriction sites, and align Sanger traces — covering the full workflow from cloning design to result verification.",
    "hero.download": "Download / Upgrade Free",
    "hero.features": "MAP · ANNOTATION · ENZYME · PRIMER · TRACE",
    "hero.platforms": "Available on",
    "hero.langBtn": "How to set the language",

    // Workbench
    "wb.eyebrow": "Workbench",
    "wb.title": <>A unified workbench for maps, sequences, and analysis</>,
    "wb.lead":
      "Map viewing, sequence editing, restriction-site inspection and protein property computation are integrated in a single interface, with views linked to the selected object.",
    "wb.1.name": "Plasmid Atlas",
    "wb.1.desc":
      "Switch between circular and linear maps in one click. Promoters, CDS, origins and poly(A) signals are color-coded by category with automatic label collision avoidance, keeping even feature-dense vectors clearly readable.",
    "wb.2.name": "Map → Sequence",
    "wb.2.desc":
      "Selecting an entry in the feature table positions the sequence view on the corresponding base range, with selection length, GC content and Tm displayed alongside; map and sequence remain linked in both directions.",
    "wb.3.name": "Restriction Sites",
    "wb.3.desc":
      "Restriction sites are annotated directly on the double-stranded sequence; hovering reveals the recognition sequence, strand direction and cut positions, including 5′ overhangs, so cloning schemes can be verified at a glance.",
    "wb.4.name": "Protein Properties",
    "wb.4.desc":
      "Selecting a CDS computes molecular weight, pI, GRAVY, aliphatic index and extinction coefficient in real time; 19 pI algorithms are built in for cross-checking, with the literature-recommended result shown by default.",

    // DayNight
    "dn.eyebrow": "Light & Dark",
    "dn.title": (
      <>
        Light and dark themes,
        <br />
        designed for long working sessions
      </>
    ),
    "dn.lead":
      "One research interface in two complete palettes: the light theme suits projection, presentation and daytime environments; the dark theme reduces visual fatigue during prolonged night-time use.",
    "dn.day": "DAY",
    "dn.night": "NIGHT",
    "dn.state.day": "▸ LIGHT THEME — light theme active",
    "dn.state.night": "▸ DARK THEME — dark theme active",
    "dn.caption.day": "DAY MODE — the same vector, full view in the light theme",
    "dn.caption.night": "NIGHT MODE — maps, sequences and enzyme sites rendered in the dark theme",
    "dn.alt.day": "GenePad light theme",
    "dn.alt.night": "GenePad dark theme",

    // Sanger
    "sg.eyebrow": "Sanger Trace",
    "sg.title": (
      <>
        Sanger sequencing results aligned
        <br />
        base by base with the reference
      </>
    ),
    "sg.lead":
      "Import an AB1 file: chromatogram, reads and reference sequence align base by base, with alignment identity and E-value reported in the results — reaction quality and mismatch positions can be read directly.",
    "sg.badge.format": "AB1 trace",
    "sg.shot1": "2KB-RCA-F — trace aligned base-by-base with the reference",
    "sg.shot2": "TOP STRAND — mismatch positions highlighted in red",

    // Toolbox
    "tb.eyebrow": "Toolbox",
    "tb.title": <>A comprehensive toolbox</>,
    "tb.lead":
      "With a sequence selected, gel simulation and sgRNA design are available directly from the context menu; the global toolbox provides the AI assistant and the Gene File Library; multilingual interface and open-with support ease integration with existing workflows.",
    "tb.groupA": "Context Menu",
    "tb.groupB": "Global Toolbox",
    "tb.groupC": "Openness",
    "tb.c1.name": "DNA Gel Simulation",
    "tb.c1.desc":
      "Select a sequence and launch gel simulation from the context menu to preview agarose band positions; mainstream ladders such as Trans2K® are built in, so expected results can be reviewed before running the gel.",
    "tb.c2.name": "Protein Gel Simulation",
    "tb.c2.desc":
      "SDS-PAGE simulation: select a CDS or an amino-acid segment to load the sample, with prestained ladders such as PageRuler as molecular-weight references; band positions are computed in real time.",
    "tb.c3.name": "CRISPR sgRNA Design",
    "tb.c3.desc":
      "Twelve recognition layouts including SpCas9, xCas9, Cas12a/b and TnpB, with configurable PAM orientation, seed-region length and off-target filtering; candidates can be annotated back onto the map in one click.",
    "tb.t1.name": "AI Assistant",
    "tb.t1.desc":
      "Reads and writes the current file's sequence, features and primers directly; adding features, computing Tm, translating proteins and predicting ORFs can all be requested in natural language.",
    "tb.t2.name": "Gene File Library",
    "tb.t2.desc":
      "Opened vectors are indexed automatically, with AI-generated batch tags and watched folders; files can be located by plasmid attributes without memorizing filenames, and retrieved through the AI assistant. Indexes only — original files are never modified.",
    "tb.o1.name": "Multilingual",
    "tb.o1.desc":
      "Chinese, English, Japanese, French, German and Russian interfaces are built in; language packs can be exported and custom languages added through AI-assisted translation.",
    "tb.o2.name": "Open With",
    "tb.o2.desc":
      "A built-in \"Open with\" function hands files to SnapGene, VS Code or any other designated tool in one click, working alongside existing workflows without restricting how files are used.",
    "tb.more": "Learn more",

    // Homepage library promo section
    "lp.lead":
      "The Gene File Library brings plasmid files stored across folders into a single searchable index, organized by project, by storage path, or by AI-generated tags; one or two attribute cues are enough for the AI to locate a plasmid, with no need to remember filenames or paths.",
    "lp.c1": "Projects · Paths · Tags",
    "lp.c2": "AI auto-tagging",
    "lp.c3": "Natural-language retrieval",
    "lp.c4": "Automatic indexing of watched folders",
    "lp.safe": "Indexes only — original files are never modified",
    "lp.cta": "Learn more",

    // Download
    "dl.eyebrow": "Download · Install / Upgrade",
    "dl.title": (
      <>
        Full-platform clients
        <br />
        for desktop and mobile
      </>
    ),
    "dl.lead":
      "Available on Windows, macOS and Linux desktops as well as Android, with consistent functionality across platforms. First-time users can install directly from a downloaded package; existing users can upgrade by downloading the latest version and installing over the old one — no uninstall needed.",
    "dl.note.desktop": "Desktop",
    "dl.note.linuxX64": "Desktop · x86_64",
    "dl.note.mobile": "Mobile",
    "dl.note.soon": "Coming soon",
    "dl.upgradeNote":
      "Already installed? Just download the latest installer and install over the existing version to upgrade — no uninstall needed. New users can install as usual after downloading.",
    "dl.cmdTitle.recommended": "Command-line install / upgrade (recommended)",
    "dl.cmdTitle.plain": "Command-line install / upgrade",
    "dl.cmd.brewLabel": "macOS · Homebrew",
    "dl.cmd.npmLabel": "Linux · npm",
    "dl.cmd.npmLabelMac": "macOS · npm",
      "dl.cmd.note": "Copy the command above, paste it into a terminal, and run it.",
    "dl.cmd.scriptLabel": "Linux · Install / upgrade script",
    "dl.cmd.scriptLabelMac": "macOS · Install / upgrade script",
    "dl.cmdTab.script": "Install / upgrade",
    "dl.cmdTab.npm": "npm",
    "dl.cmd.recommendedTag": "Recommended",
    "dl.or.linux": "Or download the installers directly",
    "dl.ai.title": "AI-assisted install / upgrade",
    "dl.ai.desc":
      "The macOS packages are unsigned and involve several manual steps. Copy the prompt below to an AI assistant (Kimi, ChatGPT, etc.) and complete the installation under its step-by-step guidance.",
    "dl.ai.prompt": `Please help me install an application called "GenePad" on macOS. Try the following methods in order and stop at the first one that succeeds:
1. Preferred: run the official one-click install script (it detects and installs Homebrew automatically, switching to a CN mirror as network conditions require). Always append the -q flag: by default the script waits for Enter before exiting, and -q skips that wait so it runs unattended:
   curl -fsSL https://genepad.cn/release/install.sh | bash -s -- -q
   Then run: open -a GenePad.
2. Alternative: install with Homebrew (adds it to Applications automatically):
   brew install genepad/tap/genepad
   Then run: open -a GenePad. If Homebrew is not installed, install it first:
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
3. Third option: install with npm (command-line launcher). If possible, also copy it into ~/Applications so it appears in Applications/Launchpad:
   npm install -g @genepad/app
   mkdir -p ~/Applications && cp -R "$(npm root -g)/@genepad/darwin-arm64/GenePad.app" ~/Applications/
   Then open it with: open -a GenePad (or run: genepad)
4. Fallback (manual): the application is unsigned and browser downloads are flagged "damaged" by Gatekeeper, so download with curl and re-sign locally. First read the latest version number from https://genepad.cn/update.json (call it VERSION, e.g. 0.7.1), then download that version's .app.tar.gz and extract it:
   curl -L -o /tmp/gene-pad-app.tar.gz "https://genepad.cn/release/mac/GenePad_\${VERSION}_Darwin_arm64.app.tar.gz"
   mkdir -p /tmp/gene-pad-extract && tar -xzf /tmp/gene-pad-app.tar.gz -C /tmp/gene-pad-extract
   mv "/tmp/gene-pad-extract/GenePad.app" /Applications/
   xattr -cr "/Applications/GenePad.app"
   codesign --force --deep --sign - "/Applications/GenePad.app"
   open "/Applications/GenePad.app"

⚠️ Note: the methods above may fail or be outdated. If a step does not work, switch to another viable approach on your own (e.g. a different way to bypass Gatekeeper, or other tools to extract and sign the app). Visit the official site https://genepad.cn only if the download links above are unreachable — the site lists alternative download links only and provides no installation support.`,
    "dl.mac.other": "Other install / upgrade options (Homebrew / npm / AI-assisted / direct downloads)",
    "dl.mac.unsigned":
      "Unsigned notice: .dmg / .app files downloaded through a browser are flagged as \"damaged\" by Gatekeeper. Open them via right-click → Open, or run xattr -cr to remove the quarantine attribute; the command-line install / upgrade above is recommended.",
    "dl.copy": "Copy",
    "dl.copied": "Copied ✓",
    "dl.filesTitle": "Download installers directly",
    "lb.close": "Close",
    "lb.prev": "Previous",
    "lb.next": "Next",
    "dl.source.direct": "Direct",
    "dl.source.gitee": "Gitee",
    "dl.source.github": "GitHub",
    "dl.giteeBadge": "CN CDN",
    "dl.arch.x64": "x86_64",
    "dl.arch.arm64": "ARM64",
    "dl.spark": "Spark Store",
    "dl.sparkNote": "Users of Chinese Linux distributions can also install or upgrade the application from the Spark app store",
    "dl.licenseTag": "LICENSE",
    "dl.license":
      "GenePad Free is free for personal evaluation and learning, covering everyday map viewing, editing and saving. Commercial use will be covered by the upcoming GenePad Pro license.",
    "dl.license.academic":
      "Academic free license: from 2026 through December 31, 2027, academic users — universities, hospital research groups, iGEM teams, researchers and students — are granted free use automatically upon download, no application or permission required. This license is limited to academic research and may not be used for any commercial purpose.",

    // Footer
    "ft.blurb":
      "A lightweight, cross-platform gene map editor built for everyday molecular cloning. Thanks to everyone who reports issues and shares suggestions.",
    "ft.col.download": "Download",
    "ft.col.support": "Feedback & Support",
    "ft.col.more": "More",
    "ft.giteeMirror": "Gitee Mirror",
    "ft.changelog": "Changelog",
    "ft.docs": "Dev Docs",
    "ft.projects": "Projects",
    "ft.library": "Gene File Library",
    "ft.ngs": "NGS Data Viewer",
    "ft.sponsor": "Sponsor the Developer",
    "ft.copyright": "© 2026 GENEPAD — MADE FOR THE BENCH",
    "fb.entry": "Feedback",
    "fb.title": "Leave Feedback",
    "fb.intro":
      "Messages are shown publicly on the Messages & Feedback page. Tell us about problems you hit, how to reproduce them, or features you would like.",
    "fb.text": "Message",
    "fb.textPh": "Describe the problem, how to reproduce it, or the feature you suggest…",
    "fb.contact": "Contact (optional, auto-masked when shown publicly)",
    "fb.contactPh": "Email / GitHub / anything",
    "fb.images": "Screenshots (optional, up to 3, ≤5MB each)",
    "fb.imageAdd": "Add image",
    "fb.imageRemove": "Remove image",
    "fb.pasteHint": "You can also paste screenshots directly (Ctrl+V)",
    "fb.captchaLoading": "Loading human verification…",
    "fb.captchaError": "Human verification failed to load — check your network and retry",
    "fb.submit": "Submit",
    "fb.sending": "Submitting…",
    "fb.success": "Message received — thanks for the feedback!",
    "fb.error": "Submission failed, please try again later",
    "fb.errorTooMany": "Up to 3 images",
    "fb.errorTooLarge": "Image exceeds the 5MB limit",
    "fb.close": "Close",
    "fb.qqTitle": "Scan to join the community",
    "fb.qqNote": "GenePad user group (QQ: 483242380)",
    "fb.viewAll": "View all feedback",
    "fbw.eyebrow": "MESSAGE BOARD",
    "fbw.title": "Messages & Feedback",
    "fbw.lead":
      "Public messages from GenePad users — use cases, bug reports and feature requests, all in the open.",
    "fbw.write": "Write a message",
    "fbw.empty": "No messages yet — be the first",
    "fbw.loading": "Loading messages…",
    "fbw.error": "Failed to load messages, please try again later",
    "fbw.loadMore": "Load more",
    "fbw.viewAll": "View all",
    "fbw.prev": "Previous",
    "fbw.next": "Next",
    "fbw.messages": "messages",
    "fbw.replyLabel": "Developer reply",

    // 子页面共用
    "sub.back": "Back to Home",

    // Tech support page
    "ts.eyebrow": "Developer Docs",
    "ts.title": "File Format Documentation",
    "ts.lead":
      "For developers building their own readers, converters or importers: the .gen and .gjson formats used by GenePad, together with the SnapGene .dna conversion scheme, are documented on dedicated pages for quick access to implementation details.",
    "ts.group.formats": "File Formats",
    "ts.group.formatsEn": "FILE FORMATS",
    "ts.group.code": "Code Samples",
    "ts.group.codeEn": "CODE SAMPLES",
    "ts.gen.title": ".gen File Definition",
    "ts.gen.desc":
      "The SQLite 3 project file: all 14 table definitions, field semantics, coordinate rules, the edit history tree, chunking and the undo mechanism. After reading you'll be able to read and write .gen on your own.",
    "ts.gjson.title": ".gjson File Definition",
    "ts.gjson.desc":
      "The JSON exchange format: top-level fields, every object definition, and fidelity differences versus .gen. After reading you'll be able to parse .gjson.",
    "ts.dna.title": ".dna Conversion Scheme",
    "ts.dna.desc":
      "The SnapGene .dna binary packet structure, flags bits, field mapping, and 0-based↔1-based coordinate conversion.",
    "ts.rust.title": "Rust Reader Examples",
    "ts.rust.desc":
      "A minimal runnable implementation reading .gen with rusqlite and .gjson with serde_json, including dependencies and expected output.",
    "ts.readDoc": "Read the doc",
    "ts.feedback":
      "If anything you need is not covered, open an issue on GitHub or Gitee and we will follow up.",

    // Projects page
    "pr.eyebrow": "Ecosystem Projects",
    "pr.title": "GenePad Ecosystem Projects",
    "pr.lead":
      "Around the molecular cloning and literature workflows, GenePad maintains a number of independent projects — from the Zotero AI plugin for literature libraries, its companion plugin restoring Zotero citations in WPS Writer, a traceable plasmid common-features library and a tissue-specific codon usage pipeline to a literature Q&A assistant for AAV research. Each project stands alone and can be used separately, aiming to reduce repeated work for researchers and developers.",
    "pr.specs": "Specifications",
    "pr.zt.title": "AI literature assistant inside Zotero",
    "pr.zt.desc":
      "An open-source plugin that integrates DeepSeek (dsh) into Zotero: an embedded AI chat window, a per-article reader assistant, streaming selection translation, and AI metadata refetch, plus AI-generated Word documents with live citation fields. All library writes go through Zotero's own APIs.",
    "pr.zt.featsTitle": "Highlights",
    "pr.zt.usage":
      "Install the .xpi from file via Zotero → Tools → Plugins to get started; download it directly from this site, and refer to the overview page for the complete feature description.",
    "pr.cf.title": "Common feature sequence library for plasmid construction",
    "pr.cf.desc":
      "A reusable element library assembled and cross-checked entry by entry from NCBI source reference plasmids. Every element records its NCBI accession and reference plasmid, so each sequence can be traced to its origin. Once imported into plasmid software, these common elements are recognized automatically on any map you open.",
    "pr.cf.catsTitle": "20 categories covered",
    "pr.cf.usage":
      "Import the .gb files under genbank/ into the common features library of SnapGene or Benchling, and these elements are auto-annotated on any plasmid map you open; the .fa files under fasta/ can be used directly for BLAST.",
    "pr.ca.title": "Human Tissue-Specific Codon Atlas",
    "pr.ca.desc":
      "An independently implemented statistical pipeline: using public GTEx gene expression and GENCODE annotations as inputs, weighted by tissue expression, it rebuilds a codon usage table for every human tissue — a reproducible, auditable tissue-specific reference for codon optimization and heterologous expression design, without depending on third-party tables under restrictive licensing.",
    "pr.ca.metricsTitle": "Output metrics",
    "pr.ca.usage":
      "python scripts/build_atlas.py rebuilds every tissue table from GTEx / GENCODE inputs; check_release.py and package_release.py handle pre-release validation and packaging.",
    "pr.aav.title": "Online literature Q&A for AAV research",
    "pr.aav.desc":
      "An online literature Q&A tool for adeno-associated virus (AAV) research: query key facts from the AAV literature conversationally to support literature surveys and vector design. It runs in the browser with nothing to install and stands apart from the main GenePad app.",
    "pr.aav.featsTitle": "Highlights",
    "pr.aav.usage":
      "Open aav.genepad.cn in your browser and ask in plain language to start querying; the tool is officially hosted by GenePad and iterated online — no installation required.",
    "pr.wc.title": "Zotero citations in WPS Writer",
    "pr.wc.desc":
      "An open-source plugin that adds WPS Writer citation support to Zotero: the official word-processor integrations cover only Word, LibreOffice and Google Docs — this plugin fills in WPS. Once installed, a \"zotero citation in WPS\" tab appears in the WPS ribbon and mirrors the Word workflow.",
    "pr.wc.featsTitle": "Highlights",
    "pr.wc.usage":
      "Grab the .xpi (direct download from this site) and install it from file via Zotero → Tools → Plugins; the plugin detects the local WPS installation and installs the add-in automatically on startup — see the dedicated page for the full walkthrough.",
    "pr.org.text":
      "These projects are incubated by the main GenePad project and maintained to the same standard; the AAV Literature Assistant is an officially hosted online service. For the source code and progress of the open-source projects, visit the GitHub organization — issues and feedback are welcome.",

    // Library page
    "lib.eyebrow": "Gene File Library",
    "lib.title": (
      <>
        Unified search and management
        <br />
        for plasmid files
      </>
    ),
    "lib.lead":
      "As projects accumulate, plasmid files scatter across folders, disks and devices, and filenames rarely reflect plasmid properties. The Gene File Library brings them into one searchable index, organized by project, by storage path and by AI-generated tags; one or two attribute cues are enough for the AI to locate the target plasmid, without remembering names or paths.",
    "lib.hero.shot": "LIBRARY — 331 plasmids indexed; the library-wide tag cloud on the right",

    "lib.pain.head": "Common issues",
    "lib.pain.headEn": "COMMON ISSUES",
    "lib.pain.title": "Familiar difficulties in plasmid file management",
    "lib.pain.1.name": "Growing collections",
    "lib.pain.1.desc":
      "As projects proceed, plasmid collections commonly grow from dozens to hundreds of files with ever-deeper folder nesting; directory structure alone no longer locates them.",
    "lib.pain.2.name": "Uncertain locations",
    "lib.pain.2.desc":
      "The same plasmid may live in different folders, on different disks or devices; when it is needed, its exact location is often unknown.",
    "lib.pain.3.name": "Uninformative names",
    "lib.pain.3.desc":
      "Search intent is usually expressed as an attribute — \"the vector carrying gene xx\" — while filenames such as pLH-sgRNA1-Muc4-11 say nothing about the plasmid's properties.",

    "lib.ways.head": "Three ways to organize",
    "lib.ways.headEn": "THREE WAYS TO ORGANIZE",
    "lib.ways.title": "Projects, paths, tags — three organizational dimensions",
    "lib.ways.1.name": "By project",
    "lib.ways.1.desc":
      "Create a project and drag plasmids into it, one project per study; opening the project shows every plasmid belonging to that study.",
    "lib.ways.2.name": "By storage path",
    "lib.ways.2.desc":
      "Nothing is moved or copied; files are browsed exactly where they are stored. The library is an index only and never modifies the originals.",
    "lib.ways.3.name": "By plasmid tags",
    "lib.ways.3.desc":
      "The AI reads each plasmid's sequence and features and generates property tags such as lentiviral, sgRNA and ampicillin; clicking a tag filters all matching plasmids — locating by attribute rather than by name.",

    "lib.tags.head": "AI Tags",
    "lib.tags.headEn": "AI TAGS",
    "lib.tags.title": "Automatic AI-generated property tags",
    "lib.tags.desc":
      "Once AI is configured, scanning or opening a plasmid automatically reads its sequence and features and generates a set of property tags; a batch refresh is available from the table header — filling only untagged entries, or regenerating all. The tag cloud summarizes the attribute distribution of the whole library; combining a few tags narrows down the target file.",
    "lib.tags.shot": "Batch refresh from the table header — fill untagged entries, or regenerate all",

    "lib.ai.head": "AI Assistant",
    "lib.ai.headEn": "AI ASSISTANT",
    "lib.ai.title": "Retrieve directly through the AI assistant",
    "lib.ai.desc":
      "Instruct the AI assistant directly — for example, \"find a Type I CRISPR plasmid\" — and it searches the entire library, listing candidates with each plasmid's properties and recommended use. Asking it to \"organize my plasmid library\" yields an analysis of the current state followed by a concrete plan.",
    "lib.ai.shot1": "AI ASSISTANT — \"Organize my plasmid library\": analyze first, then propose a plan",
    "lib.ai.shot2": "AI ASSISTANT — \"Find a Type I CRISPR plasmid\": candidates listed with properties",

    "lib.setup.head": "Getting started",
    "lib.setup.headEn": "GETTING STARTED",
    "lib.setup.title": "Initial setup in a few minutes",
    "lib.setup.lead":
      "The Gene File Library is located in GenePad's toolbox. Open it and follow these steps:",
    "lib.setup.1.name": "Open the configuration entry",
    "lib.setup.1.desc":
      "On first launch, click \"Configure AI\" in the top banner; afterwards, the settings are always reachable via the AI icon in the title bar.",
    "lib.setup.1.shot": "First launch — click \"Configure AI\" in the banner",
    "lib.setup.2.name": "Create a DeepSeek profile",
    "lib.setup.2.desc":
      "Click \"New profile\" and name it; select DeepSeek as the provider and deepseek-v4-flash as the model, then click \"Get\" next to the API Key field.",
    "lib.setup.2.shot": "AI settings — new profile, select DeepSeek, click \"Get\"",
    "lib.setup.3.name": "Obtain a DeepSeek API key",
    "lib.setup.3.desc":
      "Your browser opens the DeepSeek platform: sign up, top up your credit balance, then click \"Create API key\"; the key is shown only once — copy it immediately after creation.",
    "lib.setup.3.shot": "DeepSeek platform — create an API key and copy it immediately",
    "lib.setup.4.name": "Paste the key and save",
    "lib.setup.4.desc":
      "Back in the application, paste the key and click \"Test connection\"; once \"Connected\" is confirmed, click \"Save current profile\" and the AI is ready.",
    "lib.setup.4.shot": "Connection test passed — save the current profile",
    "lib.setup.5.name": "Set up watched folders",
    "lib.setup.5.desc":
      "Click \"Watch folders\" and add the folders where plasmids are stored. Every launch scans them automatically: new plasmids are indexed and deleted ones removed, with no manual maintenance.",
    "lib.setup.5.shot": "Watched folders — additions indexed, removals dropped, kept in sync",
    "lib.setup.note":
      "With AI configured, plasmids scanned into the library receive tags automatically. Skipping the AI setup does not affect indexing; it only disables tags and the AI assistant.",

    "lib.daily.head": "Daily workflow",
    "lib.daily.headEn": "DAILY WORKFLOW",
    "lib.daily.title": "Search results open directly in your tools",
    "lib.daily.1.name": "Open with your preferred tools",
    "lib.daily.1.desc":
      "Right-click any plasmid → \"Open with\": hand the file to SnapGene for the map or VS Code for the sequence in one click, integrating with your existing workflow.",
    "lib.daily.2.name": "Editable tags",
    "lib.daily.2.desc":
      "Tags can be edited at any time in the details panel: remove incorrect AI-generated tags and add your own, such as \"verified\" or \"shared\".",
    "lib.daily.shot":
      "Context menu — open, reveal in folder, hand off to SnapGene / VS Code; edit tags in the details panel on the right",

    "lib.final.title": "A built-in module of GenePad, not a standalone application",
    "lib.final.desc":
      "The Gene File Library is built into the GenePad gene map editor: install or upgrade GenePad and it is available in the toolbox. Free during the public beta, on every platform.",
    "lib.final.cta": "Back to Home",
    "lib.final.cta2": "Download Now",
    "lib.top.hint": "Jump straight to downloads",

    // Homepage NGS promo section
    "np.lead":
      "Open fastq.gz / fastq / fq.gz / fq sequencing files directly — right-click or drag-and-drop, with paired-end files merged automatically. Inspect per-base quality, locate variable regions by amino-acid search, clip with trim anchors and finish with a one-click library abundance report.",
    "np.c1": "fastq.gz · fq.gz without decompressing",
    "np.c2": "Paired-end auto-merge",
    "np.c3": "Per-base quality",
    "np.c4": "Trim anchors + abundance report",
    "np.cta": "Learn more",
    "np.safe": "Built into GenePad · Free beta · All platforms",

    // NGS page
    "ngs.eyebrow": "NGS Data Viewer",
    "ngs.title": (
      <>
        Second-generation (NGS) sequencing data,
        <br />
        open directly — browse, search and count
      </>
    ),
    "ngs.lead":
      "GenePad opens fastq.gz / fastq / fq.gz / fq sequencing files directly: right-click → Open with → GenePad in File Explorer, or drag the files into the window. For paired-end runs, drop the R1 and R2 files together and the pairing is recognized automatically. Browse reads one by one, inspect per-base quality and the merged consensus, locate the variable region of interest by searching an amino-acid fragment, set trim anchors to clip the whole file down to the target segment, and finish with a one-click library abundance report.",
    "ngs.hero.shot":
      "FASTQ VIEWER — paired reads merged automatically, bases color-coded by quality, file statistics on the right",

    "ngs.open.head": "Opening sequencing files",
    "ngs.open.headEn": "OPENING FASTQ FILES",
    "ngs.open.title": "Right-click or drag-and-drop — no command line needed",
    "ngs.open.lead":
      "Four extensions are supported — fastq.gz, fastq, fq.gz and fq — and gzip-compressed files open without decompressing first. Once GenePad is installed or upgraded, either of the two:",
    "ngs.open.1.name": "Right-click → Open with",
    "ngs.open.1.desc":
      "In File Explorer, right-click the sequencing file → \"Open with\": pick GenePad straight from the submenu, or select it in \"Choose another app\" and set it as the default — from then on, double-clicking a sequencing file opens it directly.",
    "ngs.open.2.name": "Drag into the window",
    "ngs.open.2.desc":
      "Drag one or more sequencing files straight into the GenePad window; both the welcome page and the workspace accept drops.",
    "ngs.open.1.shot": "Right-click menu — \"Open with\" → GenePad",
    "ngs.open.1.shot2": "\"Choose another app\" — pick GenePad in the system list, optionally as default",
    "ngs.open.2.shot": "Drag and drop — bring several sequencing files in together",

    "ngs.pair.head": "Paired-end",
    "ngs.pair.headEn": "PAIRED-END",
    "ngs.pair.title": "Mate files recognized and paired automatically",
    "ngs.pair.desc":
      "Drop the R1 and R2 files into the window together and GenePad pairs them by the first read ID; when several pairs arrive at once, a confirmation dialog lists them for manual adjustment — or one click on Auto-pair settles it. Each pair then opens as one paired-end dataset, flagged Paired-end in the interface, with a one-click R1/R2 swap on the toolbar.",
    "ngs.pair.shot": "PAIR NGS FILES — pairs are formed by first read ID, adjustable by hand",

    "ngs.reads.head": "Read-by-read browsing",
    "ngs.reads.headEn": "READS & QUALITY",
    "ngs.reads.title": "Quality and merging of every read at a glance",
    "ngs.reads.lead":
      "The main view lists every sequenced read from top to bottom, with whole-file statistics summarized in the properties panel:",
    "ngs.reads.1.name": "Automatic mate merging",
    "ngs.reads.1.desc":
      "Paired reads are merged one by one, each showing the overlap length and identity (e.g. Overlap 135bp · 99% identity), so the merge result is visible at a glance.",
    "ngs.reads.2.name": "Per-base quality",
    "ngs.reads.2.desc":
      "Every base is colored by Phred quality — green ≥30, orange 20–29, red <20 — making low-quality regions obvious in the quality bars without reading a single number.",
    "ngs.reads.3.name": "File statistics",
    "ngs.reads.3.desc":
      "The properties panel summarizes read count, total bases, read length, mean quality, quality distribution, GC content and encoding, grouped as Overall / R1 / R2; very large files load a preview only, while statistics and analysis still cover the entire file.",
    "ngs.reads.shot":
      "READS & QUALITY — browse reads top to bottom: mate merging, per-base quality bars and file statistics on the right",

    "ngs.aa.head": "Amino-acid search",
    "ngs.aa.headEn": "SEARCH BY AMINO ACIDS",
    "ngs.aa.title": "Locate the variable region by protein fragment",
    "ngs.aa.desc":
      "Switch the search box to AA mode and type an amino-acid fragment (e.g. MATNNQ): merged reads are translated and compared peptide by peptide, and each hit is boxed right in the sequence. In library sequencing the flanks stay conserved while the middle varies — querying a known conserved peptide locates the target variable region within thousands of reads.",
    "ngs.aa.shot":
      "AA SEARCH — type an amino-acid fragment; matched peptides are highlighted in the translation",

    "ngs.trim.head": "Trim anchors",
    "ngs.trim.headEn": "TRIM ANCHORS",
    "ngs.trim.title": "Set anchors and clip the whole file to the target",
    "ngs.trim.desc":
      "Set the conserved flanks as left and right trim anchors, click Trim, and the entire sequencing file is clipped in batch to keep only the variable region between them. The properties panel reports the pass rate live, along with the reads rejected for missed anchors or short inserts; processed reads can be exported in one click (Export processed reads) for downstream analysis or submission.",
    "ngs.trim.shot": "TRIM ANCHORS — left and right anchors frame the target window; pass rate shown live",

    "ngs.report.head": "Library abundance analysis",
    "ngs.report.headEn": "LIBRARY ANALYSIS",
    "ngs.report.title": "One-click abundance report for the whole file",
    "ngs.report.desc":
      "Run Sequence analysis on the trimmed data: by default the entire file is analyzed — tens of millions of reads never need to be fully loaded into memory — counting every unique sequence with its count and frequency, keeping or stripping the anchors as chosen. The result is a graphical report — a Top-sequences histogram (DNA or AA) plus a table of each sequence's length, count, frequency and +1-frame translation — alongside a full CSV export that opens directly in Excel. A simple library abundance report, done.",
    "ngs.report.shot1": "SEQUENCE ANALYSIS — the whole file by default; anchors kept or stripped",
    "ngs.report.shot2": "ANALYSIS REPORT — Top-sequences histogram and the full abundance table (CSV)",

    "ngs.video.head": "Video tutorial",
    "ngs.video.headEn": "VIDEO TUTORIAL",
    "ngs.video.lead":
      "Prefer watching? This full walkthrough plays right on the page — from opening FASTQ files and pairing mates to trimming anchors and generating the abundance report, step by step on real data.",
    "ngs.video.caption": "VIDEO TUTORIAL — full walkthrough: open → pair → browse → search → trim → report",

    "ngs.final.title": "Built into GenePad — not a standalone application",
    "ngs.final.desc":
      "NGS data viewing ships inside the GenePad gene map editor: install or upgrade GenePad and sequencing files open directly, working alongside map editing, Sanger trace alignment and more in the same application. Free during the public beta, on every platform.",
    "ngs.final.cta": "Back to Home",
    "ngs.final.cta2": "Download Now",
    "ngs.top.hint": "Jump straight to downloads",

    // Tutorial page (tutorial hub: feature guides, added over time)
    "tut.eyebrow": "Tutorials",
    "tut.title": (
      <>
        From setup to daily analysis,
        <br />
        illustrated step by step
      </>
    ),
    "tut.lead":
      "The home of GenePad's illustrated tutorials, with new guides added over time: connect DeepSeek to unlock the AI features, keep hundreds of plasmids organized in the gene file library, take an NGS dataset from fastq.gz to an abundance report — and more to come. Every step shows the real interface; just follow along in order.",
    "tut.toc.hint": "Click a card to open its tutorial",
    "tut.card.view": "Read tutorial",
    "tut.prev": "Previous",
    "tut.next": "Next",
    "tut.backTo": "All tutorials",
    "tut.toc.ai.name": "Set up AI (DeepSeek)",
    "tut.toc.ai.desc":
      "Open Settings, create a profile, get and save an API key — five steps to unlock the AI assistant and automatic plasmid tags.",
    "tut.toc.ai.en": "SET UP AI",
    "tut.toc.lib.name": "Gene file library",
    "tut.toc.lib.desc":
      "Watched folders import plasmids automatically; browse by project, path, or tag, and locate plasmids by describing them to the AI assistant.",
    "tut.toc.lib.en": "FILE LIBRARY",
    "tut.toc.ngs.name": "NGS data analysis",
    "tut.toc.ngs.desc":
      "Drag in a fastq.gz to begin: paired-end auto-matching, per-base quality, amino-acid search, anchor trimming, and an abundance report.",
    "tut.toc.ngs.en": "NGS ANALYSIS",
    "tut.toc.lang.name": "Use any language",
    "tut.toc.lang.desc":
      "Settings → Language → AI Translate: type a target language and GenePad generates the language pack and switches the whole interface — French, Russian, and more.",
    "tut.toc.lang.en": "ANY LANGUAGE",
    "tut.toc.langpack.name": "Set the UI language",
    "tut.toc.langpack.desc":
      "Open Settings → Language: switch between the built-in Chinese/English with one click, or import an official language pack for a German, Russian, Japanese, Korean, or French interface.",
    "tut.toc.langpack.en": "UI LANGUAGE",
    "tut.toc.primers.name": "Import existing primers",
    "tut.toc.primers.desc":
      "Select a region, right-click \"Add existing primer\", tick candidates from every plasmid you've opened — the ones that bind the selection land on it in one click.",
    "tut.toc.primers.en": "REUSE PRIMERS",
    "tut.toc.add-primer.name": "Add a new primer",
    "tut.toc.add-primer.desc":
      "Select a sequence — length, GC content and Tm are shown as you drag. Open the dialog from the toolbar, the context menu or Ctrl+R, confirm, and it lands on the map as a primer.",
    "tut.toc.add-primer.en": "ADD PRIMERS",

    // Tutorial categories (hub sections + sidebar navigation)
    "tut.cat.switch.name": "Switching guides",
    "tut.cat.switch.en": "SWITCHING GUIDES",
    "tut.cat.switch.desc": "Bring your SnapGene workflow over to GenePad: files interoperate, the daily workflow carries over, no need to pick one",

    "tut.cat.gs.name": "Getting started",
    "tut.cat.gs.en": "GETTING STARTED",
    "tut.cat.gs.desc": "Start here in order: connect DeepSeek first, then bring your plasmids into the library.",
    "tut.cat.cloning.name": "Molecular cloning",
    "tut.cat.cloning.en": "MOLECULAR CLONING",
    "tut.cat.cloning.desc": "Everyday cloning-design operations, illustrated step by step — more guides on the way.",
    "tut.cat.analysis.name": "Data analysis",
    "tut.cat.analysis.en": "DATA ANALYSIS",
    "tut.cat.analysis.desc": "View, search, and quantify sequencing data.",

    // Tutorial 1: set up AI
    "tut.ai.head": "Tutorial 2 · Set up AI",
    "tut.ai.headEn": "TUTORIAL 2 · SET UP DEEPSEEK",
    "tut.ai.title": "Connect DeepSeek in five steps to unlock the AI assistant and auto-tagging",
    "tut.ai.lead":
      "The AI assistant and automatic plasmid tags are powered by a large language model; DeepSeek is recommended. After the five steps below you can drive sequences and annotations in plain language, and plasmids are tagged automatically when opened or imported.",
    "tut.ai.1.name": "Open Settings",
    "tut.ai.1.desc": "Launch GenePad and click the gear icon in the top-right corner of the welcome screen.",
    "tut.ai.1.shot": "Welcome screen — click the gear icon in the top-right corner",
    "tut.ai.2.name": "Open AI Settings, create a profile",
    "tut.ai.2.desc": "Choose \"AI Settings\" in the left sidebar of the Settings window, then click \"New config\" to create an AI profile.",
    "tut.ai.2.shot": "AI settings — pick AI Settings, then click New config",
    "tut.ai.3.name": "Fill in the profile",
    "tut.ai.3.desc":
      "Name the profile, set the provider to DeepSeek and the model to deepseek-v4-flash, and leave the API URL as-is. Then click \"Get\" next to the API Key field — your browser opens the DeepSeek platform.",
    "tut.ai.3.shot": "Name the profile and pick the model — click \"Get\" beside the API key",
    "tut.ai.4.name": "Get a DeepSeek API key",
    "tut.ai.4.desc":
      "Sign up on the DeepSeek platform and top up your credit balance, click \"Create API key\", name it and confirm. The key is shown only once — copy it immediately.",
    "tut.ai.5.name": "Paste the key and save",
    "tut.ai.5.desc":
      "Back in GenePad, paste the key and click \"Test connection\". Once the connection succeeds, click \"Save current config\" — the AI features are now ready.",
    "tut.ai.note":
      "Configure once and you're set — the key is stored locally. The AI icon on the welcome screen and in the workspace opens the assistant, and plasmids are tagged automatically when opened or imported.",

    // Tutorial 1: gene file library
    "tut.lib.head": "Tutorial 3 · Gene file library",
    "tut.lib.headEn": "TUTORIAL 3 · GENE FILE LIBRARY",
    "tut.lib.title": "Turn hundreds of plasmids into one searchable library",
    "tut.lib.lead":
      "The gene file library lives in the toolbox: it never moves or copies files — it only builds a single index over the plasmids scattered across your disks. The steps below go from automatic import to finding a plasmid by describing it in one sentence.",
    "tut.lib.1.name": "Add watched folders — plasmids import themselves",
    "tut.lib.1.desc":
      "Open the gene file library → \"Watched folders\" → add the folders where you keep plasmids. Every launch re-scans them: new plasmids are indexed and deleted ones drop out — no manual upkeep.",
    "tut.lib.2.name": "Search by project, path, or tag",
    "tut.lib.2.desc":
      "Create a project and drag plasmids in to group them; browse them in place by storage path; and once AI is configured, every plasmid carries property tags — click one to filter out every matching plasmid.",
    "tut.lib.3.name": "AI generates property tags automatically",
    "tut.lib.3.desc":
      "After finishing Tutorial 2, scanning or opening a plasmid generates tags such as lentiviral, sgRNA, or ampicillin. Refresh in bulk from the table header — fill in only the missing tags, or regenerate all of them.",
    "tut.lib.4.name": "Locate plasmids through the AI assistant",
    "tut.lib.4.desc":
      "Describe what you need, e.g. \"find a Type I CRISPR plasmid\": the assistant searches the whole library and lists candidates with their properties and suggested uses.",
    "tut.lib.5.name": "Put search results straight to work",
    "tut.lib.5.desc":
      "Right-click any plasmid → \"Open with\" to hand it to SnapGene (maps) or VS Code (sequences); edit tags in the details panel — remove wrong ones, add custom ones like \"verified\".",
    "tut.lib.note":
      "The library is only an index — your files stay untouched. AI is optional: without it, import and browsing still work; only automatic tags and AI search are unavailable.",

    // Tutorial 1: NGS analysis
    "tut.ngs.head": "Tutorial 4 · NGS data analysis",
    "tut.ngs.headEn": "TUTORIAL 4 · NGS ANALYSIS",
    "tut.ngs.title": "From fastq.gz to a library abundance report",
    "tut.ngs.lead":
      "No command line required — drag your sequencing files into the window to begin. The six steps below cover the full pipeline: opening, pairing, quality checks, searching, trimming, and the abundance report, with a full video walkthrough at the end.",
    "tut.ngs.1.name": "Open the sequencing files",
    "tut.ngs.1.desc":
      "Drag one or more sequencing files straight into the GenePad window; or right-click the file in Explorer and choose \"Open with\" → GenePad. fastq.gz, fastq, fq.gz, and fq are all supported — gzip archives need no decompression.",
    "tut.ngs.2.name": "Paired-end files pair up automatically",
    "tut.ngs.2.desc":
      "Drop the R1 and R2 files in together and GenePad matches them by the first read's ID. Dropping several pairs at once brings up a confirmation dialog — let Auto-pair sort them; each pair then opens as one paired-end dataset.",
    "tut.ngs.3.name": "Browse reads and check quality",
    "tut.ngs.3.desc":
      "The main view lists every read: bases are colored by Phred quality, paired reads are merged automatically with the overlap length and identity shown, and the panel on the right summarizes read counts, GC content, and more.",
    "tut.ngs.4.name": "Find variable regions by amino-acid search",
    "tut.ngs.4.desc":
      "Switch the search box at the bottom to AA mode and enter a known conserved peptide (e.g. MATNNQ): merged reads are translated and scanned line by line, hits are boxed in place, and the variable region of interest surfaces from thousands of reads.",
    "tut.ngs.5.name": "Set anchors and trim in bulk",
    "tut.ngs.5.desc":
      "Set the conserved sequences flanking the target segment as left/right trim anchors, then click Trim to process the whole file at once — only the variable region between the anchors is kept. The panel reports the pass rate live, and trimmed reads export in one click.",
    "tut.ngs.6.name": "Generate the abundance report",
    "tut.ngs.6.desc":
      "Click Sequence analysis: GenePad counts the occurrences and frequency of every unique sequence across the whole file, produces a Top-sequences histogram with per-sequence details, and exports the full table as CSV that opens directly in Excel. A simple library abundance report, done.",

    // Tutorial 1: use any language
    "tut.lang.head": "Tutorial 5 · Use any language",
    "tut.lang.headEn": "TUTORIAL 5 · ANY LANGUAGE",
    "tut.lang.title": "Translate the interface into any language with AI",
    "tut.lang.lead":
      "GenePad ships with Chinese and English interfaces — every other language starts here: open Settings → Language, click AI Translate, and type the target language to generate and apply a language pack automatically. Finish Tutorial 2 first so the AI is configured.",
    "tut.lang.1.name": "Open Settings",
    "tut.lang.1.desc": "Same as Tutorial 2: launch GenePad and click the gear icon in the top-right corner of the welcome screen.",
    "tut.lang.2.name": "Open Language settings, click AI Translate",
    "tut.lang.2.desc":
      "Choose \"Language\" in the left sidebar and click \"AI Translate\". This page also lets you import / export language files manually.",
    "tut.lang.2.shot": "Language settings — pick Language, then click AI Translate",
    "tut.lang.3.name": "Enter the target language and translate",
    "tut.lang.3.desc":
      "Type the language name and code (e.g. français and fr), then click \"Translate\": the configured AI translates the built-in language file — long texts are done in segments, failed segments retry automatically, and the pack is imported and applied when finished.",
    "tut.lang.3.shot": "Enter the language name and code — click Translate",
    "tut.lang.4.name": "The whole interface switches over",
    "tut.lang.4.desc":
      "Once translation finishes, the entire interface switches immediately. French shown here: every menu, setting, and message is localized.",
    "tut.lang.4.shot": "The whole interface switched to French",
    "tut.lang.5.name": "Add more languages the same way",
    "tut.lang.5.desc":
      "Russian, Spanish, or any other language works the same way; imported packs can be selected, managed, or removed on the Language page.",
    "tut.lang.5.shot": "Russian added the same way",
    "tut.lang.note":
      "AI translation uses the built-in Chinese language file as its source; if a term reads oddly, export the language file, edit it by hand, and import it again.",

    // Tutorial 1: set the UI language (built-in switching + official language packs)
    "tut.langpack.head": "Tutorial 6 · Set the UI language",
    "tut.langpack.headEn": "TUTORIAL 6 · UI LANGUAGE",
    "tut.langpack.title": "Switch the interface to your language in two steps",
    "tut.langpack.lead":
      "GenePad ships with Chinese and English interfaces; German, Russian, Japanese, Korean and French come as official language packs — download one, import it in Settings, no configuration needed. The same steps apply to custom packs generated by AI translation.",
    "tut.langpack.1.name": "Open Settings",
    "tut.langpack.1.desc": "Launch GenePad and click the gear icon in the top-right corner of the welcome screen.",
    "tut.langpack.1.shot": "Welcome screen — click the gear icon in the top-right corner",
    "tut.langpack.2.name": "Open the Language settings",
    "tut.langpack.2.desc":
      "Choose \"Language\" in the left sidebar of the Settings window: click English or 中文 to switch between the built-in languages; imported language packs appear in the same list.",
    "tut.langpack.2.shot": "Language settings — click a language to switch; the buttons below import / export language files",
    "tut.langpack.3.name": "Download a language pack and import it",
    "tut.langpack.3.desc":
      "Download the .json pack for your language below, click \"Import Language File\" and pick the downloaded file. Once imported, the language appears in the list — click it to switch the whole interface; the trash icon on the right removes an imported pack.",
    "tut.langpack.3.shot": "Imported — the new language appears in the list; click to switch",
    "tut.langpack.4.name": "The whole interface switches over",
    "tut.langpack.4.desc":
      "Picking a language switches the entire interface immediately — every menu, setting, and message is localized. The five official language packs in action:",
    "tut.langpack.4.shot1": "French interface",
    "tut.langpack.4.shot2": "Korean interface",
    "tut.langpack.4.shot3": "Russian interface",
    "tut.langpack.4.shot4": "German interface",
    "tut.langpack.4.shot5": "Japanese interface",
    "tut.langpack.dl.title": "Download the official language packs (.json)",
    "tut.lang.dl.hint":
      "Skip the AI setup — download an official language pack (German, Russian, Japanese, Korean, French) and import it directly. Compatible with GenePad 0.7.x.",
    "tut.langpack.dl.hint": "Compatible with GenePad 0.7.x. No unzipping needed — import the file directly as in step 3.",
    "tut.langpack.dl.btn": "Download",
    "tut.langpack.note":
      "Language packs contain interface text only — never sequences or file data. Official packs are updated with each release; import the new file to upgrade. Want another language? Tutorial 5 generates packs for any language with AI translation.",

    // Tutorial 7: import existing primers (molecular cloning category)
    "tut.primers.head": "Tutorial 7 · Import existing primers",
    "tut.primers.headEn": "TUTORIAL 7 · IMPORT PRIMERS",
    "tut.primers.title": "Reuse the primers you already have, straight onto the current selection",
    "tut.primers.lead":
      "The primer you need for mutagenesis, assembly, or colony-check design often already lives in an old plasmid — no need to redesign it, and no need to reopen old files just to look it up. GenePad gathers primers from every plasmid you've opened: select the target region of the current plasmid, right-click → \"Add existing primer\", and tick the ones you need.",
    "tut.primers.1.name": "Select the target region, right-click → \"Add existing primer\"",
    "tut.primers.1.desc":
      "Drag-select the target region in the sequence view (a 120 bp segment at 5948–6067 in this example), then right-click and choose \"Add existing primer\".",
    "tut.primers.1.shot": "Region selected in the sequence view — choose \"Add existing primer\" in the context menu",
    "tut.primers.2.name": "Tick primers from every plasmid you've opened",
    "tut.primers.2.desc":
      "The dialog gathers primers from all the plasmid files you have opened: name, sequence, binding mode, and source file at a glance. Tick the primers you need (multi-select works) and click \"Add\" to import them into the current plasmid.",
    "tut.primers.2.shot": "Tick primers from other plasmids — the source file column shows where each came from — then click \"Add\"",
    "tut.primers.3.name": "Primers land on the selection at their binding sites",
    "tut.primers.3.desc":
      "Done — the primers that can bind the selected region are added to it, annotated at their actual binding positions and directions on both strands, with no manual alignment.",
    "tut.primers.3.shot": "Primers that bind the selected region have been added onto the selection",
    "tut.primers.note":
      "The list only includes primers from plasmids you've opened in GenePad — to make a primer available here, open the plasmid file that contains it once.",

    // Tutorial 8: add a new primer (molecular cloning category)
    "tut.add-primer.head": "Tutorial 8 · Add a new primer",
    "tut.add-primer.headEn": "TUTORIAL 8 · ADD A PRIMER",
    "tut.add-primer.title": "Turn the selected sequence into a primer",
    "tut.add-primer.lead":
      "When designing a mutagenesis, assembly, or colony-check primer, don't start from a blank form — select the target region in the sequence view and length, GC content and Tm are shown on the fly. Open the Add Primer dialog from the toolbar button, the context menu, or Ctrl+R, confirm, and the selection becomes an annotated primer on the plasmid map.",
    "tut.add-primer.1.name": "Select a sequence first",
    "tut.add-primer.1.desc":
      "Drag-select the target region in the sequence view — the selection box instantly shows position, length, GC content and Tm (a 27 bp segment at 2804–2830 in this example, GC 63.0%, Tm 68.0 °C). Fine-tune the selection until the numbers look right.",
    "tut.add-primer.1.shot": "27 bp region selected in the sequence view — the selection box shows length, GC content and Tm",
    "tut.add-primer.2.name": "Three ways to open \"Add Primer\"",
    "tut.add-primer.2.desc":
      "With the region selected, click the \"Add Primer\" toolbar button, choose \"Add Primer\" in the right-click context menu, or simply press Ctrl+R — all three open the Add Primer dialog.",
    "tut.add-primer.2.shot": "The \"Add Primer\" toolbar button and the \"Add Primer\" entry in the context menu",
    "tut.add-primer.3.name": "Use the top or bottom strand",
    "tut.add-primer.3.desc":
      "The app asks which strand supplies the primer sequence: the top strand (5'→3') or the bottom strand (5'→3'). Pick the one that matches the primer's direction — the sequence is written 5'→3' either way.",
    "tut.add-primer.3.shot": "The Select Strand dialog — use the top or bottom strand sequence",
    "tut.add-primer.4.name": "Confirm the primer details",
    "tut.add-primer.4.desc":
      "The dialog fills in the sequence automatically and reports Tm, GC content and binding-site details (score, identity, unpaired bases). Adjust the name (\"Primer 3\" by default) or add a description, then click \"Add Primer\".",
    "tut.add-primer.4.shot": "The Add Primer dialog — sequence filled in, with Tm, GC and binding-site details",
    "tut.add-primer.5.name": "The primer is annotated on the map",
    "tut.add-primer.5.desc":
      "Done — the new primer \"Primer 3\" is annotated at its binding position on both the map and the sequence view, and it is collected into the primer library for reuse later.",
    "tut.add-primer.5.shot": "The new primer \"Primer 3\" annotated on the plasmid map and sequence view",
    "tut.add-primer.note":
      "This adds a brand-new primer; to reuse one designed in an old plasmid, see Tutorial 7 \"Import existing primers\" — primers from opened plasmids and ones you created are collected into the primer library automatically.",

    // Tutorial 1: switch from SnapGene (migration category, featured first on the hub)
    "title.tutorial.snapgene": "SnapGene Alternative: Free Cross-platform Plasmid Map Software | GenePad",
    "tut.toc.snapgene.name": "Switch from SnapGene",
    "tut.toc.snapgene.desc":
      "Read and write your existing .dna files directly, cover the daily cloning workflow, plus NGS, a gene file library and other abilities SnapGene doesn't have",
    "tut.toc.snapgene.en": "SWITCH FROM SNAPGENE",
    "tut.snapgene.head": "Tutorial 1 · Switch from SnapGene",
    "tut.snapgene.headEn": "TUTORIAL 1 · SNAPGENE ALTERNATIVE",
    "tut.snapgene.title": "SnapGene Alternative: A Free Cross-platform Plasmid Map Software",
    "tut.snapgene.lead":
      "Already using SnapGene? This tutorial shows how much of your daily work GenePad takes over: existing .dna files open and save directly, maps, restriction sites, primers and Sanger alignment all behave the way you expect — plus abilities SnapGene doesn't have: NGS data viewing, a gene file library and an AI assistant. No need to pick one: GenePad's built-in \"Open with\" hands files back to SnapGene at any time.",
    "tut.snapgene.1.name": "Open your existing .dna files",
    "tut.snapgene.1.desc":
      "Drag a SnapGene .dna plasmid file into GenePad and it opens: main sequence, topology, features, primers and notes are read as-is; edits still save back to .dna, so files sent to SnapGene-using colleagues keep working.",
    "tut.snapgene.1.shot": "A .dna plasmid from Addgene opened directly: circular/linear toggle, features colored by category",
    "tut.snapgene.2.name": "Maps, sequences and restriction sites",
    "tut.snapgene.2.desc":
      "Map and sequence views are linked both ways: select an entry in the annotations table and the sequence view jumps to the bases, showing selection length, GC content and Tm. Restriction sites are drawn on the double-stranded sequence — hover to see the recognition sequence, strand, top/bottom cut positions and 5′ overhangs.",
    "tut.snapgene.2.shot1": "Selecting an entry in the annotations table jumps the sequence view and shows length, GC content and Tm",
    "tut.snapgene.2.shot2": "Restriction site hover detail: recognition sequence, cut positions and 5′ overhang",
    "tut.snapgene.3.name": "Sanger trace alignment",
    "tut.snapgene.3.desc":
      "Import AB1 trace files: chromatogram, reads and the reference sequence align base by base, with alignment identity and E-value reported and mismatches highlighted in red — judge every reaction at a glance.",
    "tut.snapgene.3.shot": "AB1 trace aligned base by base against the reference, mismatches in red",
    "tut.snapgene.4.name": "Common features and sgRNA design",
    "tut.snapgene.4.desc":
      "Open a map and promoters, resistance genes and origins are annotated automatically — the built-in feature library covers 20 categories, each entry traceable to its NCBI accession. Select a sequence, right-click, design sgRNAs: 12 recognition layouts including SpCas9, xCas9, Cas12a/b and TnpB, with PAM direction, seed length and off-target filtering configurable; candidates annotate back onto the map in one click.",
    "tut.snapgene.4.shot": "sgRNA design straight from the context menu: 12 recognition layouts, one-click annotation back to the map",
    "tut.snapgene.5.name": "Gel simulation and protein properties",
    "tut.snapgene.5.desc":
      "Simulate both agarose gels and SDS-PAGE: common ladders such as Trans2K® are built in, so band positions are predictable before you run. Selecting a CDS also computes molecular weight, isoelectric point (19 algorithms), GRAVY, aliphatic index and extinction coefficient in real time.",
    "tut.snapgene.5.shot1": "DNA gel simulation: Trans2K® ladder, digest or PCR products loaded as lanes",
    "tut.snapgene.5.shot2": "Protein properties: molecular weight, pI, GRAVY, aliphatic index and extinction coefficient",
    "tut.snapgene.6.name": "NGS data viewing",
    "tut.snapgene.6.desc":
      "Open fastq.gz / fastq / fq.gz / fq files directly (no need to decompress): paired-end R1/R2 are paired and merged read by read, every base is colored by Phred quality; search by amino-acid fragment, batch-trim with anchors and generate a library abundance report (CSV export).",
    "tut.snapgene.6.shot": "Paired reads merged one by one, bases colored by quality, summary statistics on the right",
    "tut.snapgene.7.name": "Gene file library and AI assistant",
    "tut.snapgene.7.desc":
      "Index plasmid files scattered across folders (index only — original files are never touched), let AI generate property tags automatically, and watch folders to pick up new files. The AI assistant finds files from a one-sentence description and answers questions about common features.",
    "tut.snapgene.7.shot": "Gene file library: AI-generated tags, search plasmids by tag or project",
    "tut.snapgene.8.name": "Languages and \"Open with\"",
    "tut.snapgene.8.desc":
      "Six built-in interface languages (Chinese, English, Japanese, French, German, Russian) plus AI-translated packs for any language; right-click to hand the current file to SnapGene, VS Code or any designated tool at any time — GenePad fills the gaps without taking over.",
    "tut.snapgene.8.shot1": "Language settings: six built-in languages, import or AI-generate language packs",
    "tut.snapgene.8.shot2": "\"Open with\": hand files to SnapGene, VS Code and other tools in one click",
    "tut.snapgene.note":
      "Licensing: GenePad is in a free public beta; after the beta, existing features such as map viewing, editing and saving remain free. Academic users (universities, hospital groups, iGEM, students) automatically have free usage through December 31, 2027 — no application needed; commercial use will be covered by the upcoming GenePad Pro. Molecular cloning in the toolbox already ships with partial functionality, with the full workflow still in development.",

    "tut.final.title": "Everything in these tutorials is built into GenePad — download it and give it a try",
    "tut.final.titleOne": "Everything in “{name}” is built into GenePad — download it and give it a try",
    "tut.final.desc":
      "Install or upgrade GenePad and follow along: the AI assistant, gene file library, and NGS viewer work together in the same app. Free during the public beta, on every platform.",
    "tut.final.cta": "Back to Home",
    "tut.final.cta2": "Download Now",
    "tut.top.hint": "Jump straight to downloads",

    // Stats subpage (live stats)
    "st.eyebrow": "Live Stats",
    "st.title": (
      <>
        Live install stats,
        <br />
        be the next one
      </>
    ),
    "st.lead":
      "These numbers are aggregated from the anonymous usage statistics inside the GenePad app: each installation counts as a single random identifier, with no sequences, files or personal information of any kind. The data refreshes automatically with each report — GenePad itself needs no registration.",
    "st.k.installs": "Total installs",
    "st.k.active30": "Active · 30 days",
    "st.k.active7": "Active · 7 days",
    "st.k.hours": "Total usage time",
    "st.k.hoursUnit": "hours",
    "st.chart.title": "Weekly new installs",
    "st.chart.title.daily": "Daily new installs",
    "st.chart.caption": "WEEKLY NEW INSTALLS — first launch of each installation (Mon–Sun, UTC)",
    "st.chart.caption.daily": "DAILY NEW INSTALLS — first launch date of each installation (UTC days)",
    "st.chart.note.daily": "The last bar is today and still incomplete — the number keeps growing.",
    "st.chart.note.byos": "Bar colors split by OS — hover a segment for each OS's exact count.",
    "st.chart.total": "Total",
    "st.chart.legend.aria": "Per-OS legend",
    "st.tab.aria": "Time granularity",
    "st.tab.weekly": "Weekly",
    "st.tab.daily": "Daily",
    "st.dau.title": "Daily active users",
    "st.dau.caption": "DAILY ACTIVE USERS — installations that reported a heartbeat that day (UTC days). The app reports every 7 days, so one day's value is roughly a seventh of the 7-day actives — read it as an activity trend.",
    "st.os.title": "Installs by operating system",
    "st.os.other": "Other",
    "st.updated": "Data updated",
    "st.note": "Method: aggregated by random install identifier. Statistics stop when turned off or the app is uninstalled.",
    "st.error": "Stats are temporarily unavailable — please refresh and try again later.",
    "st.cta": "Download free — become the next user",
  },
  ...extraDicts,
};

const LangContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey) => ReactNode;
}>({
  lang: "zh",
  setLang: () => {},
  t: (k) => k,
});

/* 纯语言镜像站点（en/cn/de/ru/jp/kr/fr.genepad.cn）各自锁定界面语言，
   不读缓存/浏览器语言；本地 dev 与 pages.dev 预览的 /<dir>/ 子树同样按对应语言渲染 */
function detectLang(): Lang {
  const mirror = mirrorOf();
  if (mirror) return mirror.lang;
  try {
    const saved = localStorage.getItem("genepad-lang");
    if (saved === "zh" || saved === "en") return saved;
  } catch {
    /* localStorage 不可用时忽略 */
  }
  // 主站按系统/浏览器首选语言判断：首选是中文（zh-CN/zh-TW/zh-HK…）就用中文，否则一律英文
  const primary =
    typeof navigator !== "undefined"
      ? navigator.language || navigator.languages?.[0] || ""
      : "";
  return primary.toLowerCase().startsWith("zh") ? "zh" : "en";
}

/* 各语言对应的 <html lang>（与 gen-shells 生成壳页的 lang 属性保持一致） */
const HTML_LANG: Record<Lang, string> = {
  zh: "zh-CN",
  en: "en",
  de: "de-DE",
  ru: "ru-RU",
  ja: "ja-JP",
  ko: "ko-KR",
  fr: "fr-FR",
};

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("genepad-lang", l);
    } catch {
      /* 忽略写入失败 */
    }
  };

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);

  const t = (key: TKey): ReactNode => dict[lang][key] ?? dict.zh[key] ?? key;

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

/* 页面标题：随界面语言自动切换（与静态 HTML 头部写好的 <title> 相同，仅为一致性保障） */
export function usePageTitle(key: TKey) {
  const { lang } = useLang();
  useEffect(() => {
    const title = dict[lang][key];
    if (typeof title === "string") document.title = title;
  }, [lang, key]);
}
