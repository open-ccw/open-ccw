# AGENTS.md — Open CCW 编码风格与约束

本文件是本仓库的强制编码规范。任何代码生成、修改、重构都必须遵守。与个人习惯冲突时，以本文件为准。

## 技术栈

- SvelteKit + Svelte 5（runes：`$state` / `$derived` / `$props` / `$effect`）。`vite.config.ts` 中已**强制全项目 runes 模式**（仅 node_modules 豁免），新组件禁止使用 legacy 语法（`export let`、`$:`）。
- TypeScript `strict`，`moduleResolution: "bundler"`
- Tailwind CSS v4（主题 token 在 `src/routes/tailwind.css` 的 `@theme` 中定义）
- UI 组件库：**Svelte Material UI**（`@smui/*` 与 `@smui-extra/*`），Material 3 主题由 `src/theme/` 编译产出
- API 层：`@ccw-api/api` + `@ccw-api/request`（业务请求统一走 `communityWeb` 等封装，禁止裸 `fetch` 打业务 API；SSO/OAuth 等特殊端点除外）
- 部署目标：Cloudflare（`@sveltejs/adapter-cloudflare` + `functions/`），注意 SSR 安全

## 模块导入

- 跨模块引用一律使用 `#lib` 别名，禁止深层相对路径（`../../` 超过一层即违规）。
- TypeScript 文件导入保留扩展名：`#lib/api.ts`、`#lib/auth/tokenStore`（既有代码两种并存，新代码保持与同文件现状一致即可，勿无谓改动）。
- SvelteKit 专用模块从 `$app/state`（新代码）或 `$app/env`、`$app/navigation` 导入；`$app/stores` 属于遗留，新代码不要用。
- 组件导入带 `.svelte` 扩展名。
- 高频工具从桶文件导入（`import { toast } from "#lib"`，出口在 `src/lib/index.ts`）；新增通用工具时同步维护该桶文件。

## TypeScript

- `strict` 全开，禁止 `any` 逃逸到导出 API 上。内部确需时用 `unknown` + 收窄。
- WebCrypto 的 `BufferSource` 参数只接受 `Uint8Array<ArrayBuffer>`。涉及二进制的辅助函数显式标注 `Uint8Array<ArrayBuffer>`，不要裸写 `Uint8Array`。
- Svelte 5 动态组件用 `Component<any>`（来自 `svelte`），禁止 `LegacyComponentType`。
- `request.json()` 无泛型，用 `as { ... }` 断言。
- 服务端路由中 `error()` / `redirect()` 会抛出，惯用写法是 `return error(...)`。

## SSR 安全

- 所有模块级代码可能跑在服务端。任何 `localStorage` / `sessionStorage` / `document` / `window` 访问必须满足其一：
  1. 位于 `browser` 守卫（`$app/env` 的 `browser`）之后；
  2. 位于 `onMount` 或事件处理器中；
  3. 组件内用 `browser` 三元给出 SSR 兜底值。
- 禁止在模块顶层执行浏览器专属操作。
- 从 SvelteKit 共享状态（如 `page.url`）取得的对象视为只读。需要变异时先拷贝：`const url = new URL(page.url.toString())`。

## JSDoc 与注释

- 所有导出的函数、类型、常量必须有中文 JSDoc（`/** ... */`），一句话说明用途；复杂参数补充 `@param`。
- 非导出代码不加自明注释。只有逻辑不自明处才写注释，同样用中文。
- 注释描述"为什么"，不复述"做了什么"。

## 命名与结构

- 文件与目录：组件 PascalCase（`LoginModal.svelte`），模块 camelCase（`tokenStore.ts`），路由目录小写（`oauth/callback`、`detail/[id]`）。
- 变量/函数 camelCase，类型/接口 PascalCase，模块级常量 SCREAMING_SNAKE_CASE（`OAUTH_SCOPE`）。遗留命名（如 `default_putify_config`）不迁移、不模仿。
- 存储键（localStorage/sessionStorage）集中定义在对应 config 模块（如 `oauthConfig.ts`），禁止散落字符串字面量。
- 单文件超过约 300 行时考虑拆分；组件只做一件事。

## 组件与路由结构

- 路由文件（`+page.svelte`）是薄壳：只做 SEO head、参数提取、装配 `src/lib` 下的业务组件（参照 `notice/interaction/+page.svelte`）。业务逻辑一律写在 `src/lib` 组件中。
- 新增静态页面必须同步把路径加进 `vite.config.ts` 的 `prerender.entries`。
- 每个 `+page.svelte` 提供 `<svelte:head>`：中文 `description` meta + `rel="canonical"`（生产域名 `https://ccw.kivotos.qzz.io`）；`title` 在有独立语义的页面提供。
- Svelte 5 组件约定：props 用 `let { ... }: { ... } = $props()` 解构并内联类型；回调 props 用 `onxxx` 命名；双向绑定用 `$bindable`。
- 大数组状态用 `$state.raw`（参照 `CommentView.svelte`），整块替换而非逐项 push。
- 本地静态资源从 `#lib/assets` 导入；需要拿到 SVG 原文时用 `?raw` 后缀（`import up from "#lib/assets/xxx.svg?raw"`）。
- 使用 SMUI 组件时先读该组件的 `dist` 类型定义确认 props 与插槽 API（SMUI v9 多数组件用 `slot` 而非 children），不确定时查 `node_modules/@smui/<name>/src/` 而非凭印象猜 props。

## 异步与错误处理

- 异步函数一律 `async/await`，禁止混合 `.then` 链与 `await`。
- 例外：仅做响应体解析的 `await fetch(...).then((res) => res.json())` 允许使用，链上不得混入业务逻辑。
- 网络请求失败必须有用户可见反馈（toast）或明确的状态回退，禁止静默吞错。
- 自定义错误继承 `Error` 并携带 `code` 字段（参照 `OAuthError`）。

## UI / 样式（little-style）

- **优先使用 Svelte Material UI（SMUI）**。新增界面元素前先查 `@smui/*` 与 `@smui-extra/*` 是否已有现成组件（有 `button`、`card`、`list`、`dialog`、`drawer`、`menu`、`select`、`textfield`、`checkbox`、`switch`、`tab`、`tooltip`、`data-table`、`icon-button` 等 40+ 个包），能用现成组件就不要手写裸 HTML 标签。
  - 按钮、图标按钮用 `@smui/button` / `@smui/icon-button`；卡片用 `@smui/card`；列表项用 `@smui/list`；弹层用 `@smui/dialog` / `@smui/drawer` / `@smui/menu`；表单控件用 `@smui/select` / `@smui/textfield` / `@smui/checkbox` / `@smui/switch`；数据表格用 `@smui/data-table`。
  - 图标统一走 SMUI 的 `Icon` 组件 + Material Icons 字形（`<Icon class="material-icons">redeem</Icon>`），不要手写内联 SVG 替代字形图标；确需图形化插画（如品牌 Logo）时才用 SVG。
  - SMUI 组件自带 Material 3 的 padding、圆角、ripple 与无障碍语义，**不要用 Tailwind 的 `p-*` / `rounded-*` 覆盖其结构样式**，仅允许覆盖颜色与排版（`text-*`、`bg-*`、语义 token）。
  - 确需自研组件时（如落地页的信息卡片），从 SMUI 的 `Card` / `Paper` 派生或在其基础上叠加 Tailwind 排版类，不要从零手搓 Material 视觉。
  - SMUI 的样式由 `npm run theme` 编译进 `static/smui.css` / `static/smui-dark.css`，`smui-theme` 会自动收集所有已安装 `@smui/*` 与 `@smui-extra/*` 包的样式；新增依赖后需重跑 `npm run theme`，不要手工往 `src/theme/*.scss` 里追加组件样式。
- 简约风格，浅色主题为基准；深色模式通过 `@custom-variant dark` + `.dark` 类实现，颜色一律走 `tailwind.css` 里的语义 token（`bg-bg`、`text-text-primary-on-bg`、`border-border` 等），禁止硬编码色值，白名单场景（第三方组件配色）除外。
- 统一小圆角：`rounded` / `rounded-lg`，禁止混用大圆角与异形圆角。
- !!除特别小的以外按钮使用 rounded-lg!!
- 禁止使用渐变色（`bg-gradient-*` 禁用）。
- 交互样式过渡统一 100ms（`duration-100`），超过 300ms 仅限入场/退场动画。
- 布局优先 flex（`flex` + `gap-*`），尽量少用绝对定位；绝对定位仅限浮层、角标、装饰元素。
- 禁止明显的亮色单边框；描边用 `border-border` 这类低对比 token，强调用背景色或阴影表达。
- 图标优先用 SMUI `Icon` + Material Icons 字形；需要纯图形化插画时才内联 SVG（`size-full` 填充容器），属性动画（keyframes）注册到 `@theme` 的 `--animate-*` token，组件内禁止定义 keyframes。
- 如能通过svelte实现动画, 禁止在`@theme`中修改!保证theme纯粹
- 组件的可变外观通过 props/class 传入，不在组件内部硬编码业务色值。

## Sass 编译

- Sass 由 Vite 内置预处理器编译，开发时保存即热更新，无需额外 watch 脚本。
- `@tailwindcss/vite` 插件只处理 `.css` 文件，`@import 'tailwindcss'` 与 `@theme` 必须留在 `src/routes/tailwind.css`，禁止写进 `.scss`。
- 其余全局样式写在 `src/routes/layout.scss`；组件内可用 `<style lang="scss">`，变量与嵌套由 Sass 编译。
- 语义 token 仍以 CSS 变量形式消费（如 `var(--color-bg)`），不要在 Sass 里重复定义颜色常量。

## 状态管理

- 优先 svelte store（`writable` / `derived`）+ 模块级函数，不引入额外状态库。
- 持久化写入集中在对应的 store/工具模块内（如 `tokenStore.ts`），组件不直接读写存储。
- `store.subscribe(fn)()` 是同步取值的临时快照，只能用于取值；需要长期订阅时必须保存取消函数或置于模块级有意持久。

## 安全

- 凭据（token、密码、密钥）禁止写入日志、注释、提交信息。
- OAuth 的 PKCE verifier/state 与 DPoP 设备私钥存 `localStorage` 是刻意设计（需跨标签页/跨会话复用），不属于待修复缺陷，勿擅自改为 `sessionStorage`。
- URL 拼接必须用 `URL` / `URLSearchParams`，禁止字符串拼接 query。
- 服务端代理路由必须做路径白名单校验，且对上游 URL 用解析后的字段（`pathname` / `host`）做精确匹配，禁止 `includes` / `startsWith` 判断。
- 渲染 HTML 必须经 DOMPurify，配置集中在 `purifyConfig.ts`（标签/属性双白名单 + 禁止清单），禁止绕过白名单直接 `innerHTML`。
- 第三方 iframe/播放器通信走封装好的 RPC 模块（`routes/player/[oid]/rpc.ts`），`postMessage` 目标 origin 必须显式校验。

## 提交与检查

- 交付前必须通过 `npm run check`（0 错误；`@apply` 类 CSS 警告也视为不通过）。
- 提交信息用 Conventional Commits（`feat:` / `fix:` / `refactor:` …），正文中文，说明"为什么"。
- 不提交生成物（`.svelte-kit/`、`node_modules/`）与临时脚本。

## 移动端 Trae Agent

- 手机端 Trae 会自动推送改动。**每次完成修改后必须自行手动 `git commit`**，防止自动提交生成占位或无意义信息导致历史杂乱。
- 提交前先 `git status` / `git diff` 确认改动范围，只暂存本次相关文件；提交信息仍遵循 Conventional Commits，正文中文说明"为什么"。

## 提交安全

- 禁止入库的内容：`.env*` / `.dev.vars*`（密钥、token、账号密码）、临时与调试文件（`tmp*`、`*.log`、探测/测试脚本、抓包输出）、系统垃圾（`Thumbs.db`、`.DS_Store`）。临时文件放系统临时目录，不进仓库目录。
- 危险信息一律不入库：API key、refresh token、会话 cookie、内网/QA 域名与端点、真实用户数据、服务器地址与端口组合。示例配置用占位符，真实值走环境变量或本地未入库配置。
- 提交前检查 diff：发现疑似密钥、长随机串、Bearer token 立即移除并评估是否需要撤销轮换。
- `.vscode/settings.json` **必须提交**（团队共享 TS 版本、格式化配置）；`.vscode/` 下的个人文件（`launch.json` 内含本机路径等）按需提交，不得包含本机敏感路径之外的凭据。
- 硬编码公钥常量（如 `SERVER_PUB_KEYS`）允许入库；任何私钥、共享密钥不允许。
