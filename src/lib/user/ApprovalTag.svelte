<script lang="ts">
  import type { ApprovalTagType } from './approvalType';
  import BadgeTooltip from '#lib/user/BadgeTooltip.svelte';

  let {
    tag,
    onClick,
    size = 'h-6',
  }: {
    tag: ApprovalTagType;
    onClick: ((tag: ApprovalTagType) => void) | null;
    size?: string;
  } = $props();
</script>

<BadgeTooltip
  title={tag.approvalTagName}
  description={tag.approvalTag.description}
  footnote={tag.approvalTag.prerequisite}
  class="group mr-1 ml-1 flex w-fit flex-col items-center"
>
  {#snippet badge()}
    <button
      type="button"
      onclick={() => {
        if (onClick) {
          onClick(tag);
        }
      }}
      class={onClick != null ? 'cursor-pointer' : ''}
    >
      {#if tag.adorned}
        <img src={tag.approvalIconLink} alt={tag.approvalTagName} class={size} />
      {:else}
        <img
          src={tag.approvalTag.mediumImage}
          alt={tag.approvalTagName}
          class="{size} opacity-50 blur-[1px] group-hover:opacity-100 group-hover:blur-none"
        />
      {/if}
    </button>
  {/snippet}
  {#snippet preview()}
    <img
      src={tag.approvalTag.mediumImage}
      alt=""
      aria-hidden="true"
      class="size-16 shrink-0 rounded-lg"
    />
  {/snippet}
</BadgeTooltip>
