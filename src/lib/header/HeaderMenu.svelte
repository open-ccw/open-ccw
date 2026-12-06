<script lang="ts">
  import LoginButton from '#lib/user/LoginButton.svelte';
  import AvatarToProfile from '#lib/user/AvatarToProfile.svelte';
  import { authStatus, user } from '#lib/user/userStore.ts';
  import { checkedInToday } from '#lib/user/checkin/checkInStore';
  import { notificationSummary } from '#lib/notify/notifyStatsStore';
  import { Icon } from '@smui/icon-button';
  import Badge from '@smui-extra/badge';

  let {
    onclose,
    onlogout,
  }: {
    onclose: () => void;
    onlogout: () => void;
  } = $props();

  const currentUser = $derived($user.loggedIn ? $user : null);
  const unreadCount = $derived($notificationSummary?.totalUnread ?? 0);
</script>

{#if $authStatus === 'authenticated' && currentUser}
  <a
    href="/user/{currentUser.oid}"
    class="text-text-primary-on-bg hover:bg-bg-secondary flex h-12 items-center gap-3 px-4"
    onclick={onclose}
  >
    <span class="size-8 shrink-0">
      <AvatarToProfile url={currentUser.avatar} oid={currentUser.oid} card={false} />
    </span>
    <span class="truncate text-sm font-medium">{currentUser.name || '未命名'}</span>
  </a>

  <div class="border-border mx-4 my-2 border-t"></div>

  <a
    href="/checkin"
    class="text-text-primary-on-bg hover:bg-bg-secondary flex h-12 items-center gap-3 px-4"
    onclick={onclose}
  >
    <span class="relative flex size-8 shrink-0 items-center justify-center">
      <Icon class="material-icons">redeem</Icon>
      {#if !$checkedInToday}
        <Badge
          class="bg-error! size-2! min-h-2! min-w-2! rounded-full! p-0!"
          position="inset"
          align="top-end"
        ></Badge>
      {/if}
    </span>
    <span class="text-sm font-medium">每日签到</span>
  </a>

  <a
    href="/notice/interaction"
    class="text-text-primary-on-bg hover:bg-bg-secondary flex h-12 items-center gap-3 px-4"
    onclick={onclose}
  >
    <span class="relative flex size-8 shrink-0 items-center justify-center">
      <Icon class="material-icons">notifications</Icon>
      {#if unreadCount > 0}
        <Badge
          class="bg-error! text-bg! h-4! min-h-4! min-w-4! rounded-full! px-1! py-0! text-[10px]! leading-4! font-medium!"
          position="inset"
          align="top-end"
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </Badge>
      {/if}
    </span>
    <span class="text-sm font-medium">消息通知</span>
  </a>

  <a
    href="/settings/auth"
    class="text-text-primary-on-bg hover:bg-bg-secondary flex h-12 items-center gap-3 px-4"
    onclick={onclose}
  >
    <span class="flex size-8 shrink-0 items-center justify-center">
      <Icon class="material-icons">settings</Icon>
    </span>
    <span class="text-sm font-medium">个人设置</span>
  </a>

  {@render search()}

  <div class="border-border mx-4 my-2 border-t pt-2"></div>

  <button
    class="text-error hover:bg-bg-secondary flex h-12 w-full cursor-pointer items-center gap-3 px-4"
    onclick={onlogout}
  >
    <span class="flex size-8 shrink-0 items-center justify-center">
      <Icon class="material-icons">logout</Icon>
    </span>
    <span class="text-sm font-medium">退出登录</span>
  </button>
{:else}
  {@render search()}

  {#if $authStatus === 'unknown'}
    <div class="flex flex-col gap-2 px-4 py-3">
      <div class="bg-bg-tertiary h-9 w-full animate-pulse rounded-lg"></div>
    </div>
  {:else}
    <div class="flex flex-col gap-1 px-2 py-2">
      <LoginButton {onclose}></LoginButton>
    </div>
  {/if}
{/if}

{#snippet search()}
  <a
    href="/search"
    class="text-text-primary-on-bg hover:bg-bg-secondary flex h-12 items-center gap-3 px-4"
    onclick={onclose}
  >
    <span class="flex size-8 shrink-0 items-center justify-center">
      <Icon class="material-icons">search</Icon>
    </span>
    <span class="text-sm font-medium">搜索</span>
  </a>
{/snippet}
