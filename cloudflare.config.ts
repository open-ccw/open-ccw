import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'open-ccw-mengfuzi',
    compatibilityDate: '2026-12-12',
    compatibilityFlags: ['nodejs_compat', 'nodejs_als'],
    observability: {
      enabled: true,
      logs: {
        invocationLogs: false,
      },
    },
    workersDev: false,
    cache: {
      enabled: true,
    },
    placement: { mode: 'smart' },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
