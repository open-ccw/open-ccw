<script lang="ts">
  import LoginModal from '#lib/auth/LoginModal.svelte';
  import { authStatus } from '#lib/user/userStore.ts';
  import Button from '@smui/button';

  let openLogin = $state(false);
  let {
    onclose = () => null,
    class: className = '',
  }: {
    onclose?: () => void;
    class?: string;
  } = $props();
</script>

{#if $authStatus === 'unknown'}
  <div
    class="bg-bg-tertiary h-8 w-20 animate-pulse rounded-[15px] md:h-12 md:w-28 {className}"
    aria-hidden="true"
  ></div>
{:else if $authStatus === 'guest'}
  <Button
    variant="unelevated"
    onclick={() => {
      openLogin = true;
    }}
  >
    登录
  </Button>
  {#if openLogin}
    <LoginModal
      onclose={() => {
        onclose();
        openLogin = false;
      }}
    ></LoginModal>
  {/if}
{/if}
