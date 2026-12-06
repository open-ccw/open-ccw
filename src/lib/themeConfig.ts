import { browser } from '$app/env';

/** 主题偏好存储键，与 app.html 的引导脚本保持一致 */
export const THEME_STORAGE_KEY = 'theme';

/** 按当前主题启停编译后的 SMUI 样式表 */
export function applySmuiTheme(dark: boolean): void {
  if (!browser) return;
  const light = document.querySelector<HTMLLinkElement>('link[data-smui-theme="light"]');
  const darkTheme = document.querySelector<HTMLLinkElement>('link[data-smui-theme="dark"]');
  if (light) light.media = dark ? 'not all' : 'all';
  if (darkTheme) darkTheme.media = dark ? 'all' : 'not all';
}
