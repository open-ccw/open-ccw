<script lang="ts">
  import { sso } from '#lib/api.ts';
  import { toast } from '#lib';
  import type { LocateRes, Session } from './types';
  import Button, { Label } from '@smui/button';
  import Checkbox from '@smui/checkbox';
  import { Cell, Row } from '@smui/data-table';

  let {
    session,
    onLogout,
    selected = $bindable(false),
  }: {
    session: Session;
    onLogout: () => void;
    selected: boolean;
  } = $props();

  const loginTime = $derived(new Date(session.createdAt));
  const loginType = $derived(parseLoginType(session.extra));

  let detailedLocation: LocateRes['data'] | null = $state(null);
  let loadingDetailedLocation = $state(false);
  let logoutProcessing = $state(false);
  let loadLocationError = $state('');
  let loggedOut = $state(false);

  const locationLabel = $derived.by((): string => {
    const detail = detailedLocation as LocateRes['data'] | null;
    return detail
      ? `${detail.isp} ${detail.country}-${detail.prov}-${detail.city}-${detail.area}`
      : `${session.area.country}-${session.area.province}-${session.area.city}`;
  });

  function parseLoginType(extra: string): string {
    try {
      const { loginType } = JSON.parse(extra) as { loginType?: string };
      return String(loginType ?? '').substring(3) || '未知';
    } catch {
      return '未知';
    }
  }

  async function copyIP() {
    try {
      await navigator.clipboard.writeText(session.ip);
      toast.success('已复制 IP');
    } catch (e) {
      toast.error(`复制失败：${String(e)}`);
    }
  }

  async function fetchDetailedLocation() {
    loadingDetailedLocation = true;
    loadLocationError = '';
    try {
      const response = await fetch('/settings/auth/locate', {
        method: 'POST',
        body: JSON.stringify({ ip: session.ip }),
      });
      const result = (await response.json()) as LocateRes;
      detailedLocation = result.data;
      detailedLocation.area ||= '未知地区';
    } catch (e) {
      loadLocationError = String(e);
      toast.error(`定位失败：${String(e)}`);
    } finally {
      loadingDetailedLocation = false;
    }
  }

  async function handleLogout() {
    logoutProcessing = true;
    try {
      if (await sso.logoutBySession(session.id)) {
        loggedOut = true;
        onLogout();
      }
    } catch (e) {
      toast.error(`退出失败：${String(e)}`);
    } finally {
      logoutProcessing = false;
    }
  }
</script>

<Row
  id="session-{session.id}"
  class="hover:bg-bg-secondary h-auto! min-h-12 py-2 transition-colors duration-100"
>
  <Cell checkbox>
    {#if session.currentDevice}
      <Checkbox disabled checked={false} aria-label="当前设备不可退出" />
    {:else}
      <Checkbox bind:checked={selected} aria-label="选择会话 {session.id}" />
    {/if}
  </Cell>
  <Cell numeric title={session.ip}>{session.id}</Cell>
  <Cell style="width: 100%;" title={session.device}>
    <div class="flex items-center gap-2 whitespace-nowrap">
      {#if session.currentDevice}
        <span class="bg-success inline-block size-1.5 shrink-0 rounded-full"></span>
      {/if}
      {session.device || '未知设备'}
    </div>
  </Cell>
  <Cell title={session.browser}>
    <span class="whitespace-nowrap">{session.browser || '未知浏览器'}</span>
  </Cell>
  <Cell>
    <span class="text-text-secondary whitespace-nowrap">{loginTime.toLocaleString()}</span>
  </Cell>
  <Cell>
    <div class="flex justify-center">
      <span
        class="bg-bg-tertiary text-text-secondary rounded px-2 py-0.5 text-xs whitespace-nowrap"
      >
        {loginType}
      </span>
    </div>
  </Cell>
  <Cell style="min-width: 220px;">
    <div class="relative">
      <Button
        variant="text"
        class="mdc-button--dense text-info! hover:bg-info/10! text-xs!"
        title="{locationLabel} · 点击复制 IP：{session.ip}"
        onclick={copyIP}
      >
        <Label class="block text-left leading-tight break-words whitespace-normal normal-case">
          {locationLabel}
        </Label>
      </Button>
      {#if loadLocationError}
        <span class="text-error block text-xs">{loadLocationError}</span>
      {/if}
    </div>
  </Cell>
  <Cell style="min-width: 240px;">
    <div class="flex flex-nowrap items-center justify-center gap-2 whitespace-nowrap">
      {#if session.currentDevice}
        <span
          class="bg-success/10 text-success rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap"
        >
          当前设备
        </span>
      {/if}

      {#if !detailedLocation}
        {#if loadingDetailedLocation}
          <span class="text-text-placeholder text-xs whitespace-nowrap">查询中...</span>
        {:else}
          <Button
            variant="text"
            class="mdc-button--dense text-info! hover:bg-info/10! text-xs!"
            onclick={fetchDetailedLocation}
          >
            <Label>精确定位</Label>
          </Button>
        {/if}
      {:else}
        <span class="text-text-placeholder text-xs whitespace-nowrap">已定位</span>
      {/if}

      {#if loggedOut}
        <span class="text-text-placeholder text-xs whitespace-nowrap">已退出</span>
      {:else if logoutProcessing}
        <span class="text-text-placeholder text-xs whitespace-nowrap">正在退出...</span>
      {:else if !session.currentDevice}
        <Button
          variant="text"
          class="mdc-button--dense text-error! hover:bg-error/10! text-xs!"
          onclick={handleLogout}
        >
          <Label>退出</Label>
        </Button>
      {/if}
    </div>
  </Cell>
</Row>
