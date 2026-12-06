/**
 * 落地页文案与结构化数据。
 * 与页面组件分离，便于集中维护文案与统一调整内容顺序。
 */

/** 落地页功能特性卡片 */
export interface Feature {
  /** Material Icons 图标字形名 */
  icon: string;
  /** 特性标题 */
  title: string;
  /** 特性描述 */
  description: string;
}

/** 落地页使用流程步骤 */
export interface Step {
  /** 步骤序号，从 1 开始 */
  order: number;
  /** Material Icons 图标字形名 */
  icon: string;
  /** 步骤标题 */
  title: string;
  /** 步骤描述 */
  description: string;
  /** 引导按钮文案 */
  action: string;
  /** 引导链接 */
  href: string;
}

/** 常见问题条目 */
export interface Faq {
  /** 问题 */
  question: string;
  /** 解答 */
  answer: string;
}

/** 安全与隐私要点 */
export interface SecurityItem {
  /** Material Icons 图标字形名 */
  icon: string;
  /** 要点标题 */
  title: string;
  /** 要点描述 */
  description: string;
}

/** 全部功能特性 */
export const FEATURES: Feature[] = [
  {
    icon: 'switch_account',
    title: '多账号管理',
    description:
      '支持同时保存多个 CCW 账号，一键切换身份；可信任设备启用快捷登录，下次访问无需重复输入密钥。',
  },
  {
    icon: 'vpn_key',
    title: 'OAuth 一键授权',
    description:
      '跳转 CCW 官方授权页完成授权，Token 自动回填，无需手动复制粘贴，也不需要额外安装客户端。',
  },
  {
    icon: 'redeem',
    title: '每日签到',
    description: '登录后一键完成每日签到领取金币，签到状态与金币奖励在页面内直观呈现。',
  },
  {
    icon: 'devices',
    title: '设备管理',
    description:
      '查看当前账号的全部登录会话，支持按设备逐个登出或一键退出其他设备，及时收回异常登录。',
  },
  {
    icon: 'notifications',
    title: '消息通知中心',
    description:
      '聚合内容互动、回复我的、好友分享与系统消息四类通知，未读数量一目了然，支持一键已读。',
  },
  {
    icon: 'person',
    title: '个人主页',
    description: '通过学号或 OID 访问任意用户的公开资料、作品与统计信息，也可查看自己的主页数据。',
  },
  {
    icon: 'install_mobile',
    title: 'PWA 安装支持',
    description: '渐进式网页应用，可安装到桌面与主屏，离线仍可打开，具备接近原生应用的使用体验。',
  },
  {
    icon: 'open_in_new',
    title: '完全开源',
    description: '基于 MIT 许可证开源，代码与构建流程全部公开，欢迎提交 Pull Request 参与共建。',
  },
];

/** 使用流程 */
export const STEPS: Step[] = [
  {
    order: 1,
    icon: 'vpn_key',
    title: '获取授权',
    description: '点击「CCW 一键授权」，跳转 CCW 官方页面完成授权，Token 自动回填到本地。',
    action: '立即授权',
    href: '/oauth',
  },
  {
    order: 2,
    icon: 'password',
    title: '设置本地密码',
    description:
      '为账号设置一个本地密码，用于派生加密密钥保护 Token，也可选择云端保存以便换设备登录。',
    action: '前往注册',
    href: '/register',
  },
  {
    order: 3,
    icon: 'bolt',
    title: '日常使用',
    description:
      '登录后即可签到领金币、查看消息通知、浏览作品与访问个人主页，所有功能都在同一个站点内。',
    action: '查看签到',
    href: '/checkin',
  },
];

/** 安全与隐私要点 */
export const SECURITY_ITEMS: SecurityItem[] = [
  {
    icon: 'phonelink_lock',
    title: 'Token 仅存本地',
    description: '用户 Token 只写入当前浏览器的 localStorage，服务器端不存储任何用户 Token。',
  },
  {
    icon: 'enhanced_encryption',
    title: '密码派生加密',
    description: '密码经 PBKDF2 高迭代派生密钥，配合 AES-256-GCM 加密 Token，支持逐账号独立加密。',
  },
  {
    icon: 'visibility_off',
    title: '最小化上报',
    description: '仅上报脱敏后的非敏感日志，用于排查问题；IP 属地查询等第三方调用单独说明用途。',
  },
];

/** 常见问题 */
export const FAQ: Faq[] = [
  {
    question: 'Open CCW 是 CCW 官方产品吗？',
    answer:
      '不是。Open CCW 是一款第三方开源工具，与 CCW 官方没有任何关联，CCW 相关服务、接口与数据版权归 CCW 官方所有。',
  },
  {
    question: '我的 Token 会被上传到服务器吗？',
    answer:
      '不会。Token 只保存在你的浏览器本地，并通过密码派生的密钥加密；服务器仅在登录校验时参与换取 Token，不做任何留存。',
  },
  {
    question: '密码忘了还能找回吗？',
    answer:
      '不能。密码用于派生本地加密密钥，项目不提供找回服务，遗忘后只能重新注册新账号，因此请妥善保管。',
  },
  {
    question: '使用这个启动器收费吗？',
    answer: '不收费。项目以 MIT 许可证开源，部署在 Cloudflare Workers 上，所有功能对所有用户开放。',
  },
];

/** 技术栈清单 */
export const TECH_STACK: { category: string; items: string[] }[] = [
  { category: '框架', items: ['Svelte 5', 'SvelteKit 3', 'TypeScript'] },
  { category: '样式与构建', items: ['Tailwind CSS 4', 'Vite 8', 'Svelte Material UI'] },
  { category: '部署', items: ['Cloudflare Workers', 'PWA'] },
  { category: '加密', items: ['PBKDF2', 'AES-256-GCM', 'X25519'] },
];
