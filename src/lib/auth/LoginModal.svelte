<script lang="ts">
  import { onMount } from 'svelte';
  import { get } from 'svelte/store';
  import Portal from 'svelte-portal';
  import { loginAccount } from './loginApi';
  import { toast } from '#lib';
  import AvatarImage from '#lib/user/AvatarImage.svelte';
  import { updateToken, user } from '#lib/user/userStore.ts';
  import { freshTokenFor } from '#lib/oauth/refresh';
  import Dialog, { Header, Title, Content, Actions } from '@smui/dialog';
  import Button, { Label } from '@smui/button';
  import Textfield from '@smui/textfield';
  import IconButton, { Icon } from '@smui/icon-button';
  import Select, { Option } from '@smui/select';
  import {
    displayAccountName,
    listAccounts,
    loadAccount,
    LOCAL_ACCOUNT_SUFFIX,
    removeAccount,
    saveAccount,
    setActiveAccount,
    updateAccountInfo,
    updateAccountToken,
    type Account,
  } from './tokenStore';
  import { Separator } from '@smui/list';

  let open = $state(true);
  let passkey = $state('');
  let submitting = $state(false);
  let accounts = $state<Account[]>([]);
  let selectedAccount = $state<Account | null>(null);
  let closed = false;
  type Props = { onclose(): void };

  const { onclose }: Props = $props();

  onMount(() => {
    accounts = listAccounts();
  });

  /** 关闭弹窗并通知父级卸载，重复调用只生效一次 */
  function close() {
    open = false;
  }

  // MDC 在 Esc、遮罩点击、取消按钮等路径关闭时会把 open 置回 false，此时同步通知父级卸载
  $effect(() => {
    if (!open && !closed) {
      closed = true;
      onclose();
    }
  });

  /** 登录后更新 token 与账号信息（token 过期时先刷新再拉取用户信息） */
  async function applyLogin(name: string, tok: string) {
    setActiveAccount(name);
    const finalTok = await freshTokenFor(name, tok);
    await updateToken(finalTok);
    const currentUser = get(user);
    if (currentUser.loggedIn) {
      updateAccountInfo(name, {
        avatar: currentUser.avatar,
        displayName: currentUser.name,
      });
    }
  }

  async function handleLogin(e: SubmitEvent) {
    e.preventDefault();
    if (!selectedAccount) {
      toast.warning('请先选择要登录的账号');
      return;
    }
    if (!passkey) {
      toast.warning('请输入密钥');
      return;
    }
    const name = selectedAccount.name;
    submitting = true;
    try {
      const localOnly = name.endsWith(LOCAL_ACCOUNT_SUFFIX);
      const localTok = await loadAccount(name, passkey);
      if (localTok) {
        await applyLogin(name, localTok);
        close();
        return;
      }
      if (localOnly) {
        toast.error('密钥错误');
        return;
      }
      // 本地解密失败，尝试云端登录并更新本地数据
      const tok = await loginAccount(name, passkey);
      const currentUser = get(user);
      const avatar = currentUser.loggedIn ? currentUser.avatar : '';
      const displayName = currentUser.loggedIn ? currentUser.name : '';
      if (listAccounts().some((a) => a.name === name)) {
        await updateAccountToken(name, tok, passkey, avatar, displayName);
      } else {
        await saveAccount(name, tok, passkey, avatar, displayName);
      }
      await applyLogin(name, tok);
      close();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      submitting = false;
    }
  }

  function handleAccountClick(account: Account) {
    if (selectedAccount?.name === account.name) {
      selectedAccount = null;
      passkey = '';
      return;
    }
    selectedAccount = account;
    passkey = '';
  }

  function handleRemoveAccount(account: Account) {
    removeAccount(account.name);
    if (selectedAccount?.name === account.name) {
      selectedAccount = null;
      passkey = '';
    }
    accounts = listAccounts();
    toast.success(`已删除账号 ${displayAccountName(account.name)} 的本地数据`);
  }
</script>

<Portal target="body">
  <Dialog bind:open onSMUIDialogClosed={close} aria-labelledby="login-dialog-title">
    <Header class="flex items-center justify-between">
      <Title id="login-dialog-title" class="flex-1 truncate">登录</Title>
    </Header>
    <Separator></Separator>
    <Content>
      {#if accounts.length === 0}
        <p class="text-text-secondary-on-bg py-6 text-center text-sm">本地暂无账号，请先注册</p>
      {:else}
        <Select label="选择账号" class="w-full" bind:value={selectedAccount}>
          {#each accounts as account (account.name)}
            <Option value={account}>
              {account.displayName}({displayAccountName(account.name)})
            </Option>
          {/each}
        </Select>
        <ul class="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto py-1">
          {#each accounts as account (account.name)}
            <li>
              <div
                class="relative flex cursor-pointer flex-col items-center gap-1 rounded-lg p-2 transition-colors select-none {selectedAccount?.name ===
                account.name
                  ? 'bg-primary/10 ring-primary ring-2 ring-inset'
                  : 'hover:bg-primary/5'}"
                role="button"
                tabindex="0"
                onclick={() => handleAccountClick(account)}
                onkeydown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleAccountClick(account);
                  }
                }}
              >
                <div class="size-14">
                  <AvatarImage
                    url={account.avatar || undefined}
                    alt={displayAccountName(account.name)}
                  />
                </div>
                {#if account.displayName}
                  <span
                    class="text-text-primary-on-bg w-full truncate text-center text-xs font-medium"
                  >
                    {account.displayName}
                  </span>
                {/if}
                <span
                  class="text-text-secondary-on-bg w-full truncate text-center text-xs {account.displayName
                    ? '-mt-1'
                    : ''}"
                >
                  {displayAccountName(account.name)}
                </span>
                <span class="absolute -top-1 -right-1 z-10">
                  <IconButton
                    type="button"
                    size="mini"
                    aria-label={`删除账号 ${displayAccountName(account.name)}`}
                    title="删除账号"
                    class="text-text-secondary-on-bg hover:text-error"
                    onSMUIAction={(e) => {
                      e.stopPropagation();
                      handleRemoveAccount(account);
                    }}
                  >
                    <Icon class="material-icons">close</Icon>
                  </IconButton>
                </span>
              </div>
            </li>
          {/each}
        </ul>
      {/if}

      <form id="login-form" onsubmit={handleLogin}>
        {#if selectedAccount}
          <div class="mt-4">
            <Textfield
              variant="outlined"
              label="密钥"
              type="password"
              input$autocomplete="current-password"
              bind:value={passkey}
            />
          </div>
        {/if}

        <p class="text-text-secondary-on-bg mt-4 text-center text-sm">
          还没有账号？
          <a href="/register" class="text-primary hover:underline">注册新账号</a>
        </p>
      </form>
    </Content>
    <Actions>
      <Button type="button" action="close">
        <Label>取消</Label>
      </Button>
      <Button
        type="submit"
        form="login-form"
        action=""
        variant="raised"
        disabled={submitting || accounts.length === 0}
      >
        <Label>{submitting ? '登录中...' : '登录'}</Label>
      </Button>
    </Actions>
  </Dialog>
</Portal>
