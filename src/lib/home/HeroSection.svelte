<script lang="ts">
  import { authStatus, user } from '#lib/user/userStore.ts';
  import Card, { Actions, Content, PrimaryAction } from '@smui/card';
  import Button, { Label } from '@smui/button';

  const currentUser = $derived($user.loggedIn ? $user : null);
</script>

<Card>
  <Content>
    <div class="flex flex-col items-center gap-6 text-center">
      <div class="flex flex-col gap-3">
        <h1 class="mdc-typography--headline3 font-bold!">Open CCW</h1>
        <p class="mdc-typography--subtitle1 text-text-secondary-on-bg">
          一款开源的第三方 CCW 启动器
        </p>
        <p class="mdc-typography--subtitle2 text-text-hint-on-bg">
          基于 SvelteKit 构建，部署在 Cloudflare Workers，Token 仅保存在你的浏览器本地并加密存储。
        </p>
      </div>

      <Actions>
        {#if currentUser}
          <PrimaryAction>
            <Button href="/user/{currentUser.oid}" variant="raised">进入个人主页</Button>
          </PrimaryAction>
        {:else if $authStatus === 'unknown'}
          <div class="bg-bg-tertiary h-12 w-40 animate-pulse rounded-lg" aria-hidden="true"></div>
        {:else}
          <PrimaryAction>
            <Button href="/register" variant="raised">注册账号</Button>
          </PrimaryAction>
        {/if}
        <Button href="https://github.com/open-ccw/open-ccw" variant="text" class="ml-2!">
          <svg viewBox="0 0 24 24" fill="currentColor" class="mr-2 size-6">
            <path
              d="M12 .3a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.08-.73.08-.73 1.2.08 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.6-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .3z"
            ></path>
          </svg>
          <Label>查看源码</Label>
        </Button>
      </Actions>

      <p class="text-text-hint-on-bg text-xs">本项目为第三方工具，与 CCW 官方无任何关联。</p>
    </div>
  </Content>
</Card>
