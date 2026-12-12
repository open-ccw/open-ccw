<script lang="ts">
  import DOMPurify from 'dompurify';
  import { default_purify_config } from '#lib/utils/purifyConfig';
  import Tooltip, { Content, Title, Wrapper } from '@smui/tooltip';
  import type { Snippet } from 'svelte';

  let {
    badge,
    title,
    subtitle = '',
    description = '',
    footnote = '',
    preview,
    class: className = '',
    surfaceClass = 'bg-surface!',
  }: {
    /** 徽章本体，作为悬浮卡片的触发锚点 */
    badge: Snippet;
    /** 悬浮卡片主标题 */
    title: string;
    /** 副标题，通常为一行加粗补充说明 */
    subtitle?: string;
    /** 正文说明，允许内嵌 HTML，展示前统一过白名单 */
    description?: string;
    /** 底部小字补充说明 */
    footnote?: string;
    /** 左侧大图预览区 */
    preview?: Snippet;
    /** 徽章容器附加类名 */
    class?: string;
    /** 悬浮卡片面板底色类名 */
    surfaceClass?: string;
  } = $props();
</script>

<Wrapper rich class={className}>
  {@render badge()}
  <Tooltip showDelay={50} hideDelay={200} surface$class={surfaceClass}>
    <Title>{title}</Title>
    <Content>
      <div class="flex gap-3">
        {#if preview}
          <div class="shrink-0">{@render preview()}</div>
        {/if}
        <div class="flex flex-col gap-1">
          {#if subtitle}
            <p class="text-sm font-semibold">{subtitle}</p>
          {/if}
          {#if description}
            <p class="text-sm leading-relaxed">
              {@html DOMPurify.sanitize(description, default_purify_config)}
            </p>
          {/if}
          {#if footnote}
            <p class="text-xs opacity-70">{footnote}</p>
          {/if}
        </div>
      </div>
    </Content>
  </Tooltip>
</Wrapper>
