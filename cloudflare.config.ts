import { defineConfig } from 'cf/config';

/**
 * Cloudflare Workers 部署配置。adapter-cloudflare 10 起只读取本文件，不再读取 wrangler.jsonc。
 */
export default defineConfig({
  worker: {
    name: 'open-ccw-mengfuzi',
    compatibilityDate: '2026-11-28',
    compatibilityFlags: ['nodejs_compat', 'nodejs_als'],
    observability: {
      enabled: true,
      logs: {
        // 关闭逐请求日志，降低 Workers 日志量
        invocationLogs: false,
      },
    },
    workersDev: false,
    cache: {
      enabled: true,
    },
    placement: { mode: 'smart' },
  },
});
