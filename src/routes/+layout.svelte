<script lang="ts">
  import './layout.css';
  import favicon from '#lib/assets/favicon.svg';
  import '#lib/api.ts';
  import '@material/web/all.js';
  import { styles as typescaleStyles } from '@material/web/typography/md-typescale-styles.js';
  onMount(() => {
    document.adoptedStyleSheets.push(typescaleStyles.styleSheet!);
  });

  let { children } = $props();

  import { onMount } from 'svelte';
  import { browser, dev } from '$app/env';
  import { refreshTokenIfExpired, startTokenRefreshTimer } from '#lib/oauth/refresh.ts';
  import { applyDevTokenFromUrl } from '#lib/oauth/devToken.ts';
  import { resolveAuthStatus } from '#lib/user/userStore.ts';
  import { toast } from '#lib';
  import ToastHost from '#lib/toast/ToastHost.svelte';
  import SiteFooter from '#lib/SiteFooter.svelte';

  async function setupServiceWorker(): Promise<void> {
    if (!browser || !('serviceWorker' in navigator)) {
      return;
    }
    try {
      const hostname = location.hostname;
      const localRuntime =
        hostname === 'localhost' ||
        hostname === '[::1]' ||
        hostname === '::1' ||
        /^127(?:\.\d{1,3}){3}$/.test(hostname) ||
        hostname.endsWith('.lvh.me');
      if (localRuntime) {
        for (const registration of await navigator.serviceWorker.getRegistrations()) {
          await registration.unregister();
        }
        for (const key of await caches.keys()) {
          await caches.delete(key);
        }
        return;
      }
      if (origin === 'null') {
        return;
      }
      await navigator.serviceWorker.register('/service-worker.js', {
        type: dev ? 'module' : 'classic',
      });
    } catch (e) {
      toast.error(`离线缓存初始化失败：${String(e)}`);
    }
  }

  onMount(async () => {
    void setupServiceWorker();
    // 开发/preview 的临时 token 只用于调试，不参与 refresh 续期
    if (await applyDevTokenFromUrl().catch(() => false)) {
      resolveAuthStatus();
      return;
    }
    // 会话恢复结束后再确定登录态；加载中的用户信息由 updateUser 自行决定
    refreshTokenIfExpired()
      .catch(() => {})
      .finally(resolveAuthStatus);
    startTokenRefreshTimer();
  });
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <meta name="robots" content="index, follow" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Open CCW" />
  <meta property="og:locale" content="zh_CN" />
  <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
</svelte:head>
<ToastHost />
{@render children()}
<SiteFooter />
