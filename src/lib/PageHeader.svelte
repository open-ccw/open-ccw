<script lang="ts">
  import Logo from './SiteLogo.svelte';
  import HamburgerButton from './header/HamburgerButton.svelte';
  import AppHeader, { Row, Section } from '@smui/top-app-bar';
  import type TopAppBar from '@smui/top-app-bar';
  import IconButton, { Icon } from '@smui/icon-button';
  import { authStatus, user } from '#lib/user/userStore.ts';
  import { logout } from './auth/tokenStore';
  import { goto } from '$app/navigation';
  import { notificationSummary } from './notify/notifyStatsStore';
  import { checkedInToday, fetchTodayCheckIn } from '#lib/user/checkin/checkInStore';
  import DarkModeSwitch from './DarkModeSwitch.svelte';

  let {
    menuOpen = $bindable(false),
    topAppBar = $bindable<TopAppBar | null>(null),
  } = $props();
  // v3 summary 直接提供总未读数
  let notifyCount = $derived($notificationSummary?.totalUnread ?? 0);

  async function handleLogout() {
    await logout();
    menuOpen = false;
    await goto('/');
  }

  async function updateCheckIn() {
    try {
      await fetchTodayCheckIn();
    } catch {
      checkedInToday.set(true);
    }
  }

  async function update() {
    return Promise.all([updateCheckIn()]);
  }

  $effect(() => {
    if ($user.loggedIn) {
      setTimeout(update, 10);
    }
  });
</script>

<!-- 导航栏 -->
<AppHeader variant="fixed" bind:this={topAppBar}>
  <Row>
    <Section>
      <IconButton size="mini">
        <HamburgerButton
          open={menuOpen}
          redDot={!$checkedInToday || notifyCount > 0 || $authStatus === 'guest'}
          ontoggle={() => (menuOpen = !menuOpen)}
        ></HamburgerButton>
      </IconButton>
      <a href="/" class="flex h-12 shrink-0 items-center gap-2" title="homepage">
        <div class="size-8 shrink-0"><Logo /></div>
        <span
          class="text-logo font-inter text-lg leading-none font-semibold whitespace-nowrap sm:text-xl"
        >
          Open CCW
        </span>
      </a>
    </Section>
    <Section align="end">
      <IconButton
        href="https://github.com/open-ccw/open-ccw"
        target="_blank"
        title="GitHub 仓库"
        aria-label="GitHub 仓库"
        size="mini"
      >
        <span class="block size-6 text-gray-800">
          <svg viewBox="0 0 24 24" fill="currentColor" class="size-full">
            <path
              d="M12 .3a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.08-.73.08-.73 1.2.08 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.6-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .3z"
            />
          </svg>
        </span>
      </IconButton>
      <DarkModeSwitch></DarkModeSwitch>
    </Section>
  </Row>
</AppHeader>
