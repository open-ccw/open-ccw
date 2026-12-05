<script lang="ts">
  import logo from '#lib/assets/favicon.svg';
  import coinSvg from '#lib/assets/coin.svg';
  import noticeSvg from '#lib/assets/notice.svg';
  import cogSvg from '#lib/assets/cog.svg';
  import Button, { Label } from '@smui/button';
  import Card, { Actions as CardActions, Content as CardContent } from '@smui/card';
  import Chip, { ChipSet, Text } from '@smui/chips';

  const features = [
    {
      icon: coinSvg,
      title: '每日签到',
      desc: '登录后一键签到，领取金币奖励',
    },
    {
      icon: noticeSvg,
      title: '消息通知',
      desc: '聚合互动与回复消息，不错过任何动态',
    },
    {
      icon: cogSvg,
      title: '设备管理',
      desc: '查看登录会话，随时退出可疑设备',
    },
  ];
</script>

<main
  class="mx-auto flex w-full max-w-5xl flex-col items-stretch gap-8 px-4 py-14 sm:flex-row sm:items-start"
>
  <Card class="w-full flex-1">
    <CardContent>
      <div class="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
        <div class="bg-bg-tertiary flex size-20 items-center justify-center rounded-lg p-3">
          <img src={logo} alt="Open CCW" class="size-full" />
        </div>
        <div class="flex flex-col gap-2">
          <span class="text-primary text-xs font-semibold tracking-widest">开源 · 安全 · 便捷</span>
          <h1 class="text-text-primary font-inter text-4xl font-semibold tracking-tight">
            Welcome to Open CCW
          </h1>
          <p class="text-text-secondary max-w-xl leading-relaxed">
            一款以安全为主要理念的第三方 CCW 启动器，支持 OAuth 一键授权登录、多账号管理、AES
            本地加密存储 Token 与每日签到，便捷实用。提供 PWA 支持。
          </p>
        </div>
        <ChipSet chips={['oauth', '本地加密', 'pwa支持']} nonInteractive>
          {#snippet chip(chip: string)}
            <Chip {chip} class="bg-bg-tertiary! text-text-primary! hover:text-text-primary!">
              <Text>{chip}</Text>
            </Chip>
          {/snippet}
        </ChipSet>
      </div>
    </CardContent>
    <CardActions>
      <div class="flex w-full justify-center sm:justify-start">
        <Button href="/register" variant="unelevated">
          <Label>开始使用</Label>
        </Button>
      </div>
    </CardActions>
  </Card>

  <section class="flex w-full shrink-0 flex-col gap-4 sm:w-80">
    {#each features as { icon, title, desc }}
      <Card class="transition-shadow duration-100 hover:shadow-md">
        <CardContent>
          <div class="flex items-start gap-4">
            <div
              class="bg-primary/10 flex size-12 shrink-0 items-center justify-center rounded-lg p-2"
            >
              <img src={icon} alt="" aria-hidden="true" class="size-full" />
            </div>
            <div class="flex flex-col gap-1">
              <h3 class="text-text-primary text-base font-semibold">{title}</h3>
              <p class="text-text-secondary text-sm">{desc}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    {/each}
  </section>
</main>
