<script lang="ts">
  import { Icon } from '@smui/icon-button';
  import { FEATURES } from '#lib/home/landingContent.ts';
  import Card, { Content } from '@smui/card';
  import LayoutGrid, { Cell } from '@smui/layout-grid';
  import Ripple from '@smui/ripple';
</script>

<section class="w-full" id="features">
  <h2 class="text-text-primary-on-bg mb-2 text-xl font-bold">功能特性</h2>
  <LayoutGrid class="p-0!">
    {#each FEATURES as feature (feature.title)}
      <Cell>
        <Card variant="raised" class="h-full w-full">
          <div use:Ripple={{ surface: true }}>
            <Content>
              <span
                class="text-text-primary-on-bg bg-bg-tertiary flex size-9 items-center justify-center rounded-lg"
              >
                <Icon class="material-icons" aria-hidden="true">{feature.icon}</Icon>
              </span>
              <h3 class="text-text-primary-on-bg font-semibold">{feature.title}</h3>
              <p class="text-text-secondary-on-bg text-sm leading-relaxed">{feature.description}</p>
            </Content>
          </div>
        </Card>
      </Cell>
    {/each}
  </LayoutGrid>
</section>
