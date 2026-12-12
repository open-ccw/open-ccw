<script lang="ts">
  import { getBadgeFiles, badgeInfo } from '#lib/assets/badge/badgeInfo.ts';
  import BadgeTooltip from '#lib/user/BadgeTooltip.svelte';

  let { name, size = 'h-6' }: { name: string; size?: string } = $props();

  const files = $derived(getBadgeFiles(name));
  const info = $derived(badgeInfo[name] ?? []);

  function prevent(e: Event) {
    e.preventDefault();
  }
</script>

<BadgeTooltip
  title={info[0] ?? name}
  subtitle={info[1] ?? ''}
  description={info[2] ?? ''}
  class="group relative mr-1 ml-4 flex w-fit flex-col items-center"
>
  {#snippet badge()}
    <button type="button" class="cursor-default" oncontextmenu={prevent}>
      <!-- 勋章本体 -->
      <video
        src={files.badge}
        autoplay
        muted
        loop
        playsinline
        disablepictureinpicture
        controlslist="nodownload noplaybackrate noremoteplayback noplay"
        draggable={false}
        class="{size} pointer-events-none scale-120"
        oncontextmenu={prevent}
      ></video>
    </button>
  {/snippet}
  {#snippet preview()}
    <div class="bg-bg-secondary size-16 shrink-0 overflow-hidden rounded-lg">
      <video
        src={files.icon}
        autoplay
        muted
        loop
        playsinline
        disablepictureinpicture
        controlslist="nodownload noplaybackrate noremoteplayback noplay"
        draggable={false}
        class="pointer-events-none"
        oncontextmenu={prevent}
      ></video>
    </div>
  {/snippet}
</BadgeTooltip>
