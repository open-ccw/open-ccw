<script lang="ts">
  import Chip, { ChipSet, Text as ChipText } from '@smui/chips';
  import Card, { Content } from '@smui/card';
  import LayoutGrid, { Cell } from '@smui/layout-grid';
  import { TECH_STACK } from '#lib/home/landingContent.ts';
  import Ripple from '@smui/ripple';
</script>

<section class="w-full">
  <h2 class="text-text-primary-on-bg mb-2 text-xl font-bold">技术栈</h2>
  <LayoutGrid class="p-0!">
    {#each TECH_STACK as group (group.category)}
      <Cell>
        <Card variant="raised" class="h-full w-full">
          <div class="h-full w-full" use:Ripple={{ surface: true }}>
            <Content>
              <h3 class="text-text-primary-on-bg font-semibold">{group.category}</h3>
              <ChipSet chips={group.items} nonInteractive>
                {#snippet chip(item: string)}
                  <Chip chip={item}>
                    <ChipText class="text-text-secondary-on-bg">{item}</ChipText>
                  </Chip>
                {/snippet}
              </ChipSet>
            </Content>
          </div>
        </Card>
      </Cell>
    {/each}
  </LayoutGrid>
</section>
