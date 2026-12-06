<script lang="ts">
  import { toast } from '#lib';
  import { getStudentProfile, registerAccount } from '#lib/auth/registerApi';
  import {
    listAccounts,
    localAccountName,
    saveAccount,
    setAccountRefresh,
    updateAccountToken,
  } from '#lib/auth/tokenStore';

  import ccwLogo from '#lib/assets/ccw-logo.webp';
  import { Icon } from '@smui/icon-button';
  import Button, { Label } from '@smui/button';
  import Card, { Content } from '@smui/card';
  import Checkbox from '@smui/checkbox';
  import Textfield from '@smui/textfield';

  let { token = '' } = $props();

  let password = $state('');
  let confirmPassword = $state('');
  let success = $state(false);
  let registeredName = $state('');
  let submitting = $state(false);
  let cloudSave = $state(false);
  let registeredMode = $state<'cloud' | 'local'>('cloud');

  const hasToken = () => token.trim().length > 0;

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    if (!hasToken()) {
      toast.warning('请先通过 CCW 一键授权获取 Token');
      return;
    }
    if (!password) {
      toast.warning('请输入密码');
      return;
    }
    if (!confirmPassword) {
      toast.warning('请再次输入密码确认');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('请输入相同的密码');
      return;
    }

    submitting = true;
    try {
      const t = token.trim();
      const { uid, avatar, name: displayName } = await getStudentProfile(t);
      let savedName: string;
      if (cloudSave) {
        await registerAccount(uid, t, password);
        if (listAccounts().some((a) => a.name === uid)) {
          await updateAccountToken(uid, t, password, avatar, displayName);
        } else {
          await saveAccount(uid, t, password, avatar, displayName);
        }
        registeredMode = 'cloud';
        savedName = uid;
        toast.success('注册成功');
      } else {
        const localName = localAccountName(uid);
        if (listAccounts().some((a) => a.name === localName)) {
          await updateAccountToken(localName, t, password, avatar, displayName);
        } else {
          await saveAccount(localName, t, password, avatar, displayName);
        }
        registeredMode = 'local';
        savedName = localName;
        toast.success('账号已保存到本地');
      }
      await persistOAuthRefresh(savedName);
      registeredName = uid;
      success = true;
    } catch (e) {
      toast.error(`注册失败 ${e}`);
    } finally {
      submitting = false;
    }
  }

  /** 将 OAuth 回调暂存的 refresh token 绑定到已保存账号 */
  async function persistOAuthRefresh(name: string) {
    const raw = sessionStorage.getItem('oc_oauth_refresh');
    if (!raw) {
      return;
    }
    sessionStorage.removeItem('oc_oauth_refresh');
    try {
      const { refreshToken, expiresAt } = JSON.parse(raw) as {
        refreshToken: string;
        expiresAt: number;
      };
      if (refreshToken && Number.isFinite(expiresAt)) {
        await setAccountRefresh(name, refreshToken, expiresAt);
      }
    } catch {}
  }
</script>

<div class="bg-bg flex min-h-screen w-full items-center justify-center p-4">
  <Card variant="raised" class="w-full max-w-lg">
    <Content>
      {#if success}
        <div class="flex flex-col items-center gap-4 py-6 text-center">
          <span class="text-success flex size-16 items-center justify-center">
            <Icon class="material-icons text-5xl" aria-hidden="true">check_circle</Icon>
          </span>
          <h2 class="text-text-primary-on-bg text-2xl font-bold">注册成功</h2>
          <p class="text-text-secondary-on-bg">
            {#if registeredMode === 'cloud'}
              账号 "{registeredName}" 注册成功
            {:else}
              账号 "{registeredName}" 已保存到当前设备
            {/if}
          </p>
          <Button href="/" variant="raised">
            <Label>返回首页登录</Label>
          </Button>
        </div>
      {:else}
        <h1 class="text-text-primary-on-bg mb-6 text-2xl font-bold">欢迎来到Open CCW</h1>

        <form onsubmit={handleSubmit} class="flex flex-col gap-4">
          <div class="bg-bg-secondary border-border flex items-center gap-3 rounded-lg border p-4">
            {#if hasToken()}
              <span class="text-success flex size-12 shrink-0 items-center justify-center">
                <Icon class="material-icons text-4xl" aria-hidden="true">task_alt</Icon>
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-text-primary-on-bg text-sm font-medium">已获取 CCW Token</p>
                <p class="text-text-secondary-on-bg text-xs break-all">
                  {token.trim()}
                </p>
              </div>
              <a href="/oauth" class="text-info text-xs whitespace-nowrap underline">重新授权</a>
            {:else}
              <Button href="/oauth" variant="raised" class="w-full">
                <img src={ccwLogo} alt="CCW" class="size-6 rounded-full object-contain" />
                <Label>CCW 一键授权</Label>
              </Button>
            {/if}
          </div>

          {#if hasToken()}
            <Textfield
              variant="outlined"
              label="密码（加密 Token）"
              type="password"
              input$autocomplete="new-password"
              bind:value={password}
            />
            <Textfield
              variant="outlined"
              label="确认密码"
              type="password"
              input$autocomplete="new-password"
              bind:value={confirmPassword}
            />

            <label class="flex cursor-pointer items-center gap-2 select-none">
              <Checkbox bind:checked={cloudSave} touch />
              <span class="text-text-secondary-on-bg text-sm leading-relaxed">
                云端保存账号，新设备登录无需再注册
              </span>
            </label>

            <Button type="submit" variant="raised" disabled={submitting}>
              <Label>{submitting ? '注册中...' : '注册'}</Label>
            </Button>
          {/if}

          <p class="text-text-secondary-on-bg text-center text-sm">
            已有账号？
            <a href="/" class="text-info underline">返回登录</a>
          </p>
        </form>
      {/if}
    </Content>
  </Card>
</div>
