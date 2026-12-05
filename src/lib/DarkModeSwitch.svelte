<script lang="ts">
  import IconButton, { Icon } from '@smui/icon-button';
  import { browser } from '$app/env';
  import { onMount } from 'svelte';
  import { applySmuiTheme, THEME_STORAGE_KEY } from '#lib/themeConfig';

  let dark = $state(false);
  let ready = $state(false);

  onMount(() => {
    const cachedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    dark = cachedTheme ? cachedTheme === 'dark' : true;
    ready = true;
  });

  $effect(() => {
    if (!browser || !ready) return;
    document.documentElement.classList.toggle('dark', dark);
    applySmuiTheme(dark);
    localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
  });
</script>

<IconButton
  toggle
  bind:pressed={dark}
  title={dark ? '切换到浅色模式' : '切换到深色模式'}
  aria-label={dark ? '切换到浅色模式' : '切换到深色模式'}
  size="mini"
>
  <Icon class="material-icons" on>dark_mode</Icon>
  <Icon class="material-icons">light_mode</Icon>
</IconButton>
