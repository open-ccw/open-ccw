<script lang="ts">
  import DOMPurify from 'dompurify';
  import { default_purify_config } from '#lib/utils/purifyConfig';
  import type { ApprovalTagType } from './approvalType';
  import Tooltip, { Content, Title, Wrapper } from '@smui/tooltip';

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

<Wrapper rich class="group mr-1 ml-1 flex w-fit flex-col items-center">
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

  <Tooltip showDelay={200} hideDelay={200}>
    <Title>{tag.approvalTagName}</Title>
    <Content>
      <div class="flex gap-3">
        <img
          src={tag.approvalTag.mediumImage}
          alt=""
          aria-hidden="true"
          class="size-16 shrink-0 rounded-lg"
        />
        <div class="flex flex-col gap-1">
          <p class="text-sm leading-relaxed">
            {@html DOMPurify.sanitize(tag.approvalTag.description, default_purify_config)}
          </p>
          <p class="text-xs opacity-70">{tag.approvalTag.prerequisite}</p>
        </div>
      </div>
    </Content>
  </Tooltip>
</Wrapper>
