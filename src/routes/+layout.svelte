<script lang="ts">
  import './tailwind.css';
  import './layout.scss';
  import favicon from '#lib/assets/favicon.svg';
  import '#lib/api.ts';
  import { onMount, setContext } from 'svelte';
  import { browser, dev } from '$app/env';
  import { refreshTokenIfExpired, startTokenRefreshTimer } from '#lib/oauth/refresh.ts';
  import { applyDevTokenFromUrl } from '#lib/oauth/devToken.ts';
  import { resolveAuthStatus } from '#lib/user/userStore.ts';
  import { toast } from '#lib';
  import ToastHost from '#lib/toast/ToastHost.svelte';
  import SiteFooter from '#lib/SiteFooter.svelte';
  import Drawer, { AppContent, Content as DrawerContent, Scrim } from '@smui/drawer';
  import PageHeader from '#lib/PageHeader.svelte';
  import HeaderMenu from '#lib/header/HeaderMenu.svelte';
  import { logout } from '#lib/auth/tokenStore';
  import { goto } from '$app/navigation';
  import TopAppBar, { AutoAdjust } from '@smui/top-app-bar';

  let { children } = $props();
  let openDrawer = $state(false);
  let topBar = $state<TopAppBar | null>(null);

  $effect(() => {
    if (!browser || !openDrawer) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  });

  async function handleLogout() {
    await logout();
    openDrawer = false;
    await goto('/');
  }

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

  $effect(() => {
    setContext('topBarHeight', topBar?.getElement()?.clientHeight);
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
<Drawer variant="modal" fixed bind:open={openDrawer}>
  <DrawerContent>
    <HeaderMenu onclose={() => (openDrawer = false)} onlogout={handleLogout}></HeaderMenu>
  </DrawerContent>
</Drawer>
<Scrim fixed></Scrim>
<PageHeader bind:menuOpen={openDrawer} bind:topAppBar={topBar}></PageHeader>
<AppContent class="z-0">
  <AutoAdjust topAppBar={topBar}>
    <main>
      {@render children()}
    </main>
  </AutoAdjust>
</AppContent>
<SiteFooter />
