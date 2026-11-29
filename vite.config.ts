import tailwindcss from '@tailwindcss/vite';
import adapterCF from '@sveltejs/adapter-cloudflare';
import adapterNode from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  return {
    plugins: [
      tailwindcss(),
      sveltekit({
        compilerOptions: {
          // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
          runes: ({ filename }) =>
            filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
        },
        adapter:
          mode == 'cf'
            ? adapterCF({
                config: './wrangler.jsonc',
                platformProxy: {},
              })
            : adapterNode({ out: '.output/server' }),
        serviceWorker: {
          register: false,
        },
      }),
    ],
    build: {
      minify: true,
      sourcemap: true,
    },
    host: 'openccw.lvh.me',
  };
});
