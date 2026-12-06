<script lang="ts">
  import { Icon } from '@smui/icon-button';
  import Button, { Label } from '@smui/button';
  import Card, { Actions, Content } from '@smui/card';
  import LayoutGrid, { Cell } from '@smui/layout-grid';
  import { STEPS } from '#lib/home/landingContent.ts';
</script>

<section class="w-full">
  <h2 class="text-text-primary mb-2 text-xl font-bold">三步开始使用</h2>
  <LayoutGrid class="p-0!">
    {#each STEPS as step (step.order)}
      <Cell>
        <Card variant="raised" class="h-full w-full">
          <Content>
            <div class="flex items-center gap-3">
              <span
                class="bg-bg-tertiary text-text-primary flex size-9 shrink-0 items-center justify-center rounded-lg"
              >
                <Icon class="material-icons" aria-hidden="true">{step.icon}</Icon>
              </span>
              <div class="flex flex-col">
                <span class="text-text-secondary text-xs">第 {step.order} 步</span>
                <h3 class="text-text-primary font-semibold">{step.title}</h3>
              </div>
            </div>
            <p class="text-text-secondary text-sm leading-relaxed">{step.description}</p>
          </Content>
          <Actions>
            <Button href={step.href} variant="text">
              <Icon class="material-icons" aria-hidden="true">arrow_forward</Icon>
              <Label>{step.action}</Label>
            </Button>
          </Actions>
        </Card>
      </Cell>
    {/each}
  </LayoutGrid>
</section>
