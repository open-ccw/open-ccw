<script lang="ts">
  import { Icon } from '@smui/icon-button';
  import Accordion, { Content, Header, Panel } from '@smui-extra/accordion';
  import { FAQ } from '#lib/home/landingContent.ts';
</script>

<section class="w-full">
  <h2 class="text-text-primary mb-2 text-xl font-bold">常见问题</h2>
  <Accordion>
    {#each FAQ as item (item.question)}
      <Panel>
        <Header>
          {item.question}
          {#snippet icon()}
            <Icon class="material-icons" aria-hidden="true">expand_more</Icon>
          {/snippet}
        </Header>
        <Content>
          <p class="text-text-secondary text-sm leading-relaxed">{item.answer}</p>
        </Content>
      </Panel>
    {/each}
  </Accordion>
</section>
