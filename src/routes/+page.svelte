<script lang="ts">
  import { page } from '$app/state';
  import Header from '#lib/PageHeader.svelte';
  import logo from '#lib/assets/favicon.svg';
  import coinSvg from '#lib/assets/coin.svg';
  import noticeSvg from '#lib/assets/notice.svg';
  import cogSvg from '#lib/assets/cog.svg';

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

<svelte:head>
  <title>Open CCW-第三方 CCW 启动器</title>
  <meta
    name="description"
    content="Open CCW 是一款开源的第三方 CCW 社区客户端，基于svelte框架，支持 OAuth 一键授权登录、多账号管理、AES 本地加密存储 Token、每日签到领金币。是一款以安全为主要理念，便捷实用的 CCW 第三方启动器。同时提供了pwa支持。"
  />
  <meta
    name="keywords"
    content="Open CCW, CCW启动器, CCW第三方客户端, CCW开源, CCW签到, CCW OAuth登录"
  />
  <link rel="canonical" href="https://{page.url.host}/" />
  <meta name="og:title" content="Open CCW-第三方 CCW 启动器" />
  <meta
    name="og:description"
    content="Open CCW 是一款开源的第三方 CCW 社区客户端，基于svelte框架，支持 OAuth 一键授权登录、多账号管理、AES 本地加密存储 Token、每日签到领金币。是一款以安全为主要理念，便捷实用的 CCW 第三方启动器。同时提供了pwa支持。"
  />
</svelte:head>

<Header></Header>

<main class="flex w-full flex-col items-center gap-10 px-4 py-14">
  <section
    class="border-border bg-bg-secondary flex w-full max-w-3xl flex-col items-center gap-6 rounded-lg px-6 py-10 text-center shadow-sm sm:px-10"
  >
    <div class="bg-primary/10 flex size-20 items-center justify-center rounded-lg p-3">
      <img src={logo} alt="Open CCW" class="size-full" />
    </div>
    <div class="flex flex-col gap-2">
      <span class="text-primary text-xs font-semibold tracking-widest">开源 · 安全 · 便捷</span>
      <h1 class="text-text-primary font-inter text-4xl font-semibold tracking-tight">
        Welcome to Open CCW
      </h1>
      <p class="text-text-secondary mx-auto max-w-xl leading-relaxed">
        一款以安全为主要理念的第三方 CCW 启动器，支持 OAuth 一键授权登录、多账号管理、AES
        本地加密存储 Token 与每日签到，便捷实用。提供 PWA 支持。
      </p>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-3">
      <md-filled-button href="/register">开始使用</md-filled-button>
      <md-filled-tonal-button href="/oauth" label="通过第三方登录">
        通过第三方登录
      </md-filled-tonal-button>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-2">
      <span class="bg-bg-tertiary/60 text-text-secondary rounded-lg px-3 py-1 text-xs">
        OAuth 授权
      </span>
      <span class="bg-bg-tertiary/60 text-text-secondary rounded-lg px-3 py-1 text-xs">
        本地加密
      </span>
      <span class="bg-bg-tertiary/60 text-text-secondary rounded-lg px-3 py-1 text-xs">
        PWA 支持
      </span>
    </div>
  </section>

  <section class="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
    {#each features as { icon, title, desc }}
      <div
        class="border-border bg-bg-secondary hover:bg-bg-tertiary/60 flex flex-col gap-3 rounded-lg border p-6 shadow-sm transition-colors duration-100"
      >
        <div class="bg-primary/10 flex size-12 items-center justify-center rounded-lg p-2">
          <img src={icon} alt="" aria-hidden="true" class="size-full" />
        </div>
        <h3 class="text-text-primary text-base font-semibold">{title}</h3>
        <p class="text-text-secondary text-sm">{desc}</p>
      </div>
    {/each}
  </section>
</main>
