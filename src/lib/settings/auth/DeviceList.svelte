<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { tick } from 'svelte';
  import { communityWeb, sso } from '#lib/api.ts';
  import DeviceTableRow from './DeviceTableRow.svelte';
  import type { Session } from './types';
  import Error from '#lib/utils/Error.svelte';
  import { toast } from '#lib';
  import { authStatus, user } from '#lib/user/userStore.ts';
  import {
    clearAccountRefresh,
    getAccountRefresh,
    getActiveAccount,
    logout,
  } from '#lib/auth/tokenStore.ts';
  import { revokeOauthToken } from '#lib/oauth/client.ts';
  import Button, { Label } from '@smui/button';
  import Checkbox from '@smui/checkbox';
  import { Label as CommonLabel } from '@smui/common';
  import DataTable, { Body, Cell, Head, Pagination, Row } from '@smui/data-table';
  import IconButton, { Icon } from '@smui/icon-button';
  import LinearProgress from '@smui/linear-progress';
  import Select, { Option } from '@smui/select';

  let sessions = $state.raw<Session[]>([]);
  let loading = $state(true);
  let loggingOutAll = $state(false);
  let loggingOutOauth = $state(false);
  let error = $state('');
  let selected: Record<number, boolean> = $state({});
  let hasOauthRefresh = $state(false);

  const deviceCount = $derived(sessions.length);
  const otherDeviceCount = $derived(sessions.filter((s) => !s.currentDevice).length);
  const selectedSessions = $derived(sessions.filter((s) => selected[s.id] && !s.currentDevice));
  const selectedCount = $derived(selectedSessions.length);

  let perPage = $state(10);
  let currentPage = $state(0);
  const start = $derived(currentPage * perPage);
  const end = $derived(Math.min(start + perPage, sessions.length));
  const pagedSessions = $derived(sessions.slice(start, end));
  const lastPage = $derived(Math.max(Math.ceil(sessions.length / perPage) - 1, 0));
  const rangeStart = $derived(sessions.length === 0 ? 0 : start + 1);
  const pageSelectable = $derived(pagedSessions.filter((s) => !s.currentDevice));
  const pageAllSelected = $derived(
    pageSelectable.length > 0 && pageSelectable.every((s) => selected[s.id]),
  );
  const pageSomeSelected = $derived(pageSelectable.some((s) => selected[s.id]));

  $effect(() => {
    if (currentPage > lastPage) {
      currentPage = lastPage;
    }
  });

  function togglePageSelection(event: Event) {
    const checked = (event.currentTarget as HTMLInputElement).checked;
    for (const session of pageSelectable) {
      selected[session.id] = checked;
    }
    selected = { ...selected };
  }

  /** URL ?session= 指定的会话 id，加载完成后滚动定位并高亮 */
  const targetSessionId = $derived(page.url.searchParams.get('session'));

  async function locateSession() {
    if (!targetSessionId) {
      return;
    }
    const index = sessions.findIndex((s) => String(s.id) === targetSessionId);
    const target = sessions[index];
    if (target) {
      currentPage = Math.floor(index / perPage);
      if (!target.currentDevice) {
        selected[target.id] = true;
        selected = { ...selected };
      }
    }
    await tick();
    const row = document.getElementById(`session-${targetSessionId}`);
    if (!row) {
      return;
    }
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.animate(
      [
        { background: 'transparent' },
        { background: 'color-mix(in srgb, var(--color-success) 20%, transparent)' },
        { background: 'transparent' },
      ],
      { duration: 300 },
    );
  }

  $effect(() => {
    if ($user.loggedIn) {
      setTimeout(() => {
        void (async () => {
          const name = getActiveAccount();
          hasOauthRefresh = Boolean(name && (await getAccountRefresh(name))?.refreshToken);
        })();
      }, 10);
    }
  });

  $effect(() => {
    if ($user.loggedIn) {
      setTimeout(() => void refreshSessions(), 10);
    }
  });

  async function refreshSessions() {
    selected = {};
    currentPage = 0;
    loading = true;
    error = '';
    sessions = [];
    try {
      const count = await communityWeb.getStudentSessions({ perPage: 1 });
      const result = await communityWeb.getStudentSessions({
        perPage: count.totalNum,
        sortField: 'createdAt',
      });
      sessions = result.data;
      for (const session of sessions) {
        selected[session.id] = false;
      }
    } catch (e) {
      error = String(e);
      toast.error(`设备列表加载失败：${String(e)}`);
    } finally {
      loading = false;
      await locateSession();
    }
  }

  async function logoutAll() {
    loggingOutAll = true;
    const others = sessions.filter((s) => !s.currentDevice);
    try {
      for (const session of others) {
        await sso.logoutBySession(session.id);
      }
      toast.success(`已退出 ${others.length} 台设备`);
      await refreshSessions();
    } catch (e) {
      toast.error(`退出设备失败：${String(e)}`);
    } finally {
      loggingOutAll = false;
    }
  }

  async function logoutSelected() {
    if (selectedCount === 0) return;
    loggingOutAll = true;
    try {
      for (const session of selectedSessions) {
        await sso.logoutBySession(session.id);
      }
      toast.success(`已退出 ${selectedSessions.length} 台设备`);
      await refreshSessions();
    } catch (e) {
      toast.error(`退出设备失败：${String(e)}`);
    } finally {
      loggingOutAll = false;
    }
  }

  /** 撤销当前账号的 OAuth refresh token 并退出登录 */
  async function logoutOauth() {
    const name = getActiveAccount();
    const refreshToken = name ? (await getAccountRefresh(name))?.refreshToken : null;
    if (!refreshToken) {
      toast.warning('当前账号无 OAuth 登录信息');
      return;
    }
    if (!confirm('将撤销当前 OAuth 账号的 refresh token，退出后需重新授权登录。确定继续？')) {
      return;
    }
    loggingOutOauth = true;
    try {
      await revokeOauthToken(refreshToken);
      clearAccountRefresh(name!);
      await logout();
      toast.success('已退出 OAuth 账号');
      await goto('/');
    } catch (e) {
      toast.error(String(e));
    } finally {
      loggingOutOauth = false;
    }
  }
</script>

<h1 class="text-text-primary w-full text-center text-lg font-bold">登录设备管理</h1>

{#if $authStatus === 'guest'}
  <Error error="请登录"></Error>
{:else if error}
  <Error {error}></Error>
{:else}
  <div class="mx-auto w-full max-w-7xl px-4 pb-12">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p class="text-text-secondary text-sm">
        {#if loading}
          正在加载设备信息...
        {:else if sessions.length === 0}
          暂无已登录的设备
        {:else}
          当前共 <span class="text-success font-semibold">{deviceCount}</span>
          台设备在线
          {#if otherDeviceCount > 0}
            ，其中 <span class="text-warning font-semibold">{otherDeviceCount}</span> 台为其他设备
          {/if}
        {/if}
      </p>

      <div class="flex flex-wrap items-center justify-end gap-2">
        {#if hasOauthRefresh}
          <Button
            variant="outlined"
            class="rounded-lg border-error! bg-error/10! text-error! hover:bg-error/20! disabled:border-border! disabled:bg-transparent! disabled:text-text-disabled!"
            disabled={loggingOutOauth}
            onclick={logoutOauth}
          >
            <Label>{loggingOutOauth ? '正在退出 OAuth...' : '退出当前 OAuth 账号'}</Label>
          </Button>
        {/if}

        <Button
          variant="outlined"
          class="rounded-lg border-warning! bg-warning/10! text-warning! hover:bg-warning/20! disabled:border-border! disabled:bg-transparent! disabled:text-text-disabled!"
          disabled={loggingOutAll || selectedCount === 0}
          onclick={logoutSelected}
        >
          <Label>
            {loggingOutAll ? `正在退出 ${selectedCount} 台...` : `退出选中设备 (${selectedCount})`}
          </Label>
        </Button>

        {#if otherDeviceCount > 0}
          <Button
            variant="outlined"
            class="rounded-lg border-error! bg-error/10! text-error! hover:bg-error/20! disabled:border-border! disabled:bg-transparent! disabled:text-text-disabled!"
            disabled={loggingOutAll}
            onclick={logoutAll}
          >
            <Label>退出全部设备</Label>
          </Button>
        {/if}
      </div>
    </div>

    <DataTable
      stickyHeader
      table$aria-label="登录设备列表"
      style="width: 100%;"
      table$style="min-width: 1120px;"
    >
      <Head>
        <Row>
          <Cell checkbox>
            <Checkbox
              checked={pageAllSelected}
              indeterminate={pageSomeSelected && !pageAllSelected}
              aria-label="选择本页设备"
              onchange={togglePageSelection}
            />
          </Cell>
          <Cell numeric>ID</Cell>
          <Cell style="width: 100%;">设备</Cell>
          <Cell>浏览器</Cell>
          <Cell>登录时间</Cell>
          <Cell>登录方式</Cell>
          <Cell style="min-width: 220px;">属地</Cell>
          <Cell style="min-width: 240px;">操作</Cell>
        </Row>
      </Head>
      <Body>
        {#if loading}
          <Row>
            <Cell colspan={8} class="text-text-placeholder py-12 text-center">
              正在加载设备列表...
            </Cell>
          </Row>
        {:else if sessions.length === 0}
          <Row>
            <Cell colspan={8} class="text-text-placeholder py-12 text-center">
              暂无设备记录
            </Cell>
          </Row>
        {:else}
          {#each pagedSessions as session (session.id)}
            <DeviceTableRow
              {session}
              onLogout={refreshSessions}
              bind:selected={selected[session.id]}
            />
          {/each}
        {/if}
      </Body>

      {#snippet progress()}
        <LinearProgress indeterminate closed={!loading} aria-label="正在加载设备列表" />
      {/snippet}

      {#snippet paginate()}
        <Pagination>
          {#snippet rowsPerPage()}
            <CommonLabel>每页行数</CommonLabel>
            <Select variant="outlined" bind:value={perPage} noLabel>
              <Option value={10}>10</Option>
              <Option value={25}>25</Option>
              <Option value={50}>50</Option>
            </Select>
          {/snippet}
          {#snippet total()}
            {rangeStart}-{end} / {sessions.length}
          {/snippet}

          <IconButton
            action="first-page"
            title="第一页"
            onclick={() => (currentPage = 0)}
            disabled={currentPage === 0}
          >
            <Icon class="material-icons">first_page</Icon>
          </IconButton>
          <IconButton
            action="prev-page"
            title="上一页"
            onclick={() => currentPage--}
            disabled={currentPage === 0}
          >
            <Icon class="material-icons">chevron_left</Icon>
          </IconButton>
          <IconButton
            action="next-page"
            title="下一页"
            onclick={() => currentPage++}
            disabled={currentPage === lastPage}
          >
            <Icon class="material-icons">chevron_right</Icon>
          </IconButton>
          <IconButton
            action="last-page"
            title="最后一页"
            onclick={() => (currentPage = lastPage)}
            disabled={currentPage === lastPage}
          >
            <Icon class="material-icons">last_page</Icon>
          </IconButton>
        </Pagination>
      {/snippet}
    </DataTable>
  </div>
{/if}
