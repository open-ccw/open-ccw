<script lang="ts">
  let {
    open,
    redDot,
    ontoggle,
  }: {
    open: boolean;
    redDot: boolean;
    ontoggle: () => void;
  } = $props();
</script>

<div class="relative flex shrink-0 items-center">
  <md-icon-button
    role="button"
    tabindex="0"
    title="菜单"
    aria-label="菜单"
    aria-expanded={open}
    onclick={ontoggle}
    onkeydown={(e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ontoggle();
      }
    }}
  >
    <span class="block size-6">
      {#if open}
        <svg viewBox="0 0 24 24" fill="currentColor" class="size-full" aria-hidden="true">
          <path
            d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
          />
        </svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="currentColor" class="size-full" aria-hidden="true">
          <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
        </svg>
      {/if}
    </span>
  </md-icon-button>
  {#if redDot}
    <span
      class="bg-error pointer-events-none absolute top-0.5 right-0.5 size-2 rounded-full md:size-3"
    ></span>
  {/if}
</div>
