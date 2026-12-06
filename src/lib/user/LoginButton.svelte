<script lang="ts">
  import LoginModal from '#lib/auth/LoginModal.svelte';
  import { authStatus } from '#lib/user/userStore.ts';

  let openLogin = $state(false);
  let {
    onclose = () => null,
    variant = 'outline',
    class: className = '',
  }: {
    onclose?: () => void;
    /** 按钮外观：outline 为描边（菜单内默认），solid 为填充主色（落地页 CTA） */
    variant?: 'outline' | 'solid';
    class?: string;
  } = $props();
</script>

{#if $authStatus === 'unknown'}
  <div
    class="bg-bg-tertiary h-8 w-20 animate-pulse rounded-[15px] md:h-12 md:w-28 {className}"
    aria-hidden="true"
  ></div>
{:else if $authStatus === 'guest'}
  <button
    class="h-8 w-auto cursor-pointer pr-6 pl-6 text-xl md:h-12 md:text-2xl {variant === 'solid'
      ? 'bg-primary hover:bg-primary-hover active:bg-primary-active text-on-primary rounded-lg'
      : 'border-primary text-primary rounded-[15px] border-2'} {className}"
    onclick={() => {
      openLogin = true;
    }}
  >
    登录
  </button>
  {#if openLogin}
    <LoginModal
      onclose={() => {
        onclose();
        openLogin = false;
      }}
    ></LoginModal>
  {/if}
{/if}
