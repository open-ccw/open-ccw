<script lang="ts">
  /**
   * 全站页脚：展示域名与部署服务的友情链接（DigitalPlat 免费域名 / Cloudflare）
   */
  const DIGITALPLAT_URL = 'https://dashboard.digitalplat.org/signup?ref=b7rmffqzpy';
  const CLOUDFLARE_URL = 'https://www.cloudflare.com/';
  const GITHUB_URL = 'https://github.com/open-ccw/open-ccw';
  import BottomAppBar from '@smui-extra/bottom-app-bar';
  import { Text } from '@smui/list';
</script>

<BottomAppBar variant="static">
  <div class="text-text-secondary-on-bg mdc-typography--caption m-auto w-fit">
    <Text>域名由</Text>
    <a
      href={DIGITALPLAT_URL}
      target="_blank"
      rel="noopener noreferrer"
      class="text-text-hint-on-bg hover:text-text-secondary-on-bg underline transition-colors duration-100"
    >
      DigitalPlat FreeDomain
    </a>
    <Text>提供 · 部署于</Text>
    <a
      href={CLOUDFLARE_URL}
      target="_blank"
      rel="noopener noreferrer"
      class="text-text-hint-on-bg hover:text-text-secondary-on-bg underline transition-colors duration-100"
    >
      Cloudflare Workers
    </a>
  </div>
</BottomAppBar>
