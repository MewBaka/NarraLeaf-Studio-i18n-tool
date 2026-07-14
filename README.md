# NarraLeaf-Studio-i18n-tool

用于 [NarraLeaf-Studio](https://github.com/NarraLeaf/NarraLeaf-Studio) 的可视化 i18n 翻译工具。
**纯 Python 标准库 + 原生前端**，无需 Node、无需 npm、无需构建，浏览器里即可使用。

A browser-based translation editor for the NarraLeaf-Studio i18n catalog. Backend is
pure Python (standard library only); frontend is vanilla HTML/CSS/JS with no build step.

---

## 快速开始 / Quick start

只需要 **Python 3.8+**，无需安装任何依赖：

```bash
python3 app.py
```

程序会启动本地服务器并自动打开浏览器（默认 http://127.0.0.1:8760/）。

其他参数：

```bash
python3 app.py --no-open        # 不自动打开浏览器
python3 app.py --port 9000      # 指定端口
```

> 服务器仅监听 `127.0.0.1`（本机），不会暴露到局域网 —— 因为它可以读写你的项目文件。

---

## 功能 / Features

- **选择项目文件夹** —— 自动读取 `<项目>/src/shared/i18n/catalog`。识别不到会提示「这不是 NarraLeaf-Studio 项目」。启动时会自动打开上次的目录，只有读取失败时才要求重新选择。
- **语言下拉框** —— 按 catalog 下的语言文件夹列出（如 `en`、`zh`）。`en` 为源语言，不可作为编辑目标。
- **顶部三个图标** —— 📁 重新选择文件夹；🌐 界面语言（中/英/日，按浏览器语言自动切换，可手动覆盖）；🐙 打开本仓库。
- **列表三列（路径 / 原文 / 译文）** —— 可拖动表头**自由调整顺序**、拖动分隔线**调整列宽**；译文为**可调节大小的输入框**（可调整行高）。列顺序与列宽会被记住。
- **原文复制 / 译文粘贴** —— 原文旁有复制按钮；译文框内有粘贴按钮（整段替换）。
- **搜索、仅未翻译筛选、每命名空间进度、整体进度**。
- **保存** —— 按源语言的键顺序回写目标语言的 `.ts` 文件，保留文件头注释，自动重写 `index.ts`。源语言永不被写入。有未保存更改时关闭页面会提示。

---

## 工作原理 / How it works

catalog 目录结构：

```
<project>/src/shared/i18n/catalog/
├── en/              # 源语言（结构权威，工具不会修改）
│   ├── common.ts    # 每个 .ts 文件是一个命名空间
│   ├── story.ts
│   └── index.ts
├── zh/              # 目标语言
└── types.ts
```

每个命名空间文件形如：

```ts
import type { LocaleNamespace } from "../types";

export const common = {
    ok: "确定",
    panel: { storiesCount: "故事（{count}）" },   // 支持嵌套 / 复数对象
} satisfies LocaleNamespace<"common">;
```

- [`catalog.py`](catalog.py) —— 用手写的 TypeScript 对象字面量扫描器解析这些 `.ts` 文件（正确处理注释、单/双/反引号、`as const` / `satisfies`、转义、复数 `{ one, other }`），并在保存时按源语言键顺序重新生成目标语言文件。
- [`app.py`](app.py) —— 基于 `http.server` 的本地服务器，提供静态页面与 `/api/*` 接口（选择目录、读取项目、保存）。macOS 用系统原生「选择文件夹」对话框，其他平台回退到 tkinter；也支持直接粘贴路径或用内置目录浏览器。
- [`web/`](web/) —— 单页前端（`index.html` / `styles.css` / `app.js`），无构建、可离线。

保存只影响译文内容；文件会被重新格式化（可能与 prettier 的行内对象写法略有差异），但**翻译数据与键顺序完全保留**。

---

## 项目结构 / Layout

```
app.py            # Python 服务器（stdlib）
catalog.py        # .ts 解析 / 写回
web/              # 前端：index.html, styles.css, app.js
```
