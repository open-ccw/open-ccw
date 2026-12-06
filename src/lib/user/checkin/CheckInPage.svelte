<script lang="ts">
  import Button from '@smui/button';
  import Card, { Actions as CardActions, Content as CardContent } from '@smui/card';
  import LinearProgress from '@smui/linear-progress';
  import coinSvg from '#lib/assets/coin.svg';
  import { toast } from '#lib';
  import { communityWeb } from '#lib/api.ts';
  import LoginButton from '#lib/user/LoginButton.svelte';
  import { authStatus } from '#lib/user/userStore.ts';
  import { checkedInToday, fetchTodayCheckIn } from '#lib/user/checkin/checkInStore';
  import Coin from '#lib/user/checkin/CoinImage.svelte';

  let checking = $state(false);
  let checkedIn = $state(false);
  let loading = $state(true);
  let error = $state('');
  let bucks = $state(0);
  let coinCount = $state(0);

  async function loadCheckIn(): Promise<void> {
    loading = true;
    error = '';
    try {
      const today = await fetchTodayCheckIn();
      checkedIn = today.isCheckIn;
      bucks = today.bucks;
      const account = await communityWeb.getPersonalCurrencyAccount();
      coinCount = account.internalCurrencyBalance;
    } catch (e) {
      error = String(e);
      toast.error(`签到信息加载失败：${String(e)}`);
    } finally {
      loading = false;
    }
  }

  async function handleCheckIn(): Promise<void> {
    if (checking) return;
    checking = true;
    error = '';
    try {
      const success = await communityWeb.insertCheckInRecord();
      if (!success) throw new Error('签到未成功');
      coinCount += bucks;
      checkedIn = true;
      checkedInToday.set(true);
      toast.success(`签到成功，获得 ${bucks} 金币`);
    } catch (e) {
      error = String(e);
      toast.error(`签到失败：${String(e)}`);
    } finally {
      checking = false;
    }
  }

  $effect(() => {
    if ($authStatus === 'authenticated') {
      void loadCheckIn();
    } else if ($authStatus === 'guest') {
      loading = false;
    }
  });
</script>

<div class="flex w-full justify-center px-4 py-10">
  <Card class="w-full max-w-lg">
    <CardContent>
      <div class="flex flex-col items-center gap-6 py-4 text-center">
        <div class="bg-primary/10 flex size-20 items-center justify-center rounded-lg p-4">
          <img src={coinSvg} alt="金币" class="size-full" />
        </div>
        <div class="flex flex-col gap-2">
          <h1 class="text-text-primary-on-bg text-2xl font-semibold">每日签到</h1>
          <p class="text-text-secondary text-sm">登录后每日签到，领取金币奖励</p>
        </div>

        {#if $authStatus === 'unknown'}
          <LinearProgress indeterminate />
          <p class="text-text-secondary text-sm">正在确认登录状态...</p>
        {:else if $authStatus === 'guest'}
          <p class="text-text-secondary text-sm">登录后即可查看今日签到状态并领取奖励</p>
          <div class="w-32"><LoginButton /></div>
        {:else if loading}
          <LinearProgress indeterminate />
          <p class="text-text-secondary text-sm">正在加载签到信息...</p>
        {:else if error}
          <p class="text-error text-sm">{error}</p>
          <Button variant="outlined" class="rounded-lg" onclick={() => void loadCheckIn()}>
            重试
          </Button>
        {:else}
          <div class="mx-auto h-16 w-16"><Coin {bucks} /></div>
          <p class="text-text-primary-on-bg text-lg font-semibold">
            {checkedIn ? '今日已签到' : '今日尚未签到'}
          </p>
          <p class="text-text-secondary text-sm">
            今日奖励 <span class="text-success font-semibold">+{bucks}</span> 金币
          </p>
          <p class="text-text-secondary text-sm">当前金币：{coinCount}</p>
        {/if}
      </div>
    </CardContent>

    <CardActions fullBleed>
      <div class="flex w-full flex-col gap-2 p-4 sm:flex-row sm:justify-center">
        {#if $authStatus === 'authenticated' && !loading && !error && !checkedIn}
          <Button
            variant="unelevated"
            class="rounded-lg"
            disabled={checking}
            onclick={() => void handleCheckIn()}
          >
            {checking ? '签到中...' : '立即签到'}
          </Button>
        {/if}
        <Button variant="text" href="/" class="rounded-lg">返回首页</Button>
      </div>
    </CardActions>
  </Card>
</div>
