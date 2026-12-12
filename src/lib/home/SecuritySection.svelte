<script lang="ts">
  import { Icon } from '@smui/icon-button';
  import Card, { Content } from '@smui/card';
  import LayoutGrid, { Cell } from '@smui/layout-grid';
  import { SECURITY_ITEMS } from '#lib/home/landingContent.ts';
  import Ripple from '@smui/ripple';
</script>

<section class="w-full">
  <h2 class="text-text-primary-on-bg mb-2 text-xl font-bold">安全与隐私</h2>
  <LayoutGrid class="p-0!">
    {#each SECURITY_ITEMS as item (item.title)}
      <Cell>
        <Card variant="raised" class="h-full w-full">
          <div class="h-full w-full" use:Ripple={{ surface: true }}>
            <Content>
              <span
                class="bg-bg-tertiary text-text-primary-on-bg flex size-9 items-center justify-center rounded-lg"
              >
                <Icon class="material-icons" aria-hidden="true">{item.icon}</Icon>
              </span>
              <h3 class="text-text-primary-on-bg font-semibold">{item.title}</h3>
              <p class="text-text-secondary-on-bg text-sm leading-relaxed">{item.description}</p>
            </Content>
          </div>
        </Card>
      </Cell>
    {/each}
  </LayoutGrid>
  <p class="text-text-hint-on-bg mt-3 text-xs leading-relaxed">
    使用本工具即表示你知晓并同意：账号密码保存在云端用于登录校验，Token
    仅存本地浏览器并以密码派生密钥加密； 设备管理会将登录会话的 IP
    地址发送至第三方服务用于属地展示；密码不提供找回服务。
  </p>
</section>
