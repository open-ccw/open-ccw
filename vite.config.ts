import tailwindcss from '@tailwindcss/vite';
import adapterCF from '@sveltejs/adapter-cloudflare';
import adapterBin from '@sveltejs/adapter-bun';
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
            : adapterBin({
                out: '.output',
                serverOptions: {
                  port: 3000,
                },
              }),
        serviceWorker: {
          register: false,
        },
      }),
    ],
    build: {
      minify: true,
      sourcemap: true,
    },
    server: {
      host: 'localhost',
      allowedHosts: ['localhost', '127.0.0.1', 'openccw.lvh.me', '.lvh.me'],
    },
  };
});
