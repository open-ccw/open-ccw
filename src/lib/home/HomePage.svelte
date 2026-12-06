<script lang="ts">
  import HeroSection from '#lib/home/HeroSection.svelte';
  import FeatureSection from '#lib/home/FeatureSection.svelte';
  import StepsSection from '#lib/home/StepsSection.svelte';
  import SecuritySection from '#lib/home/SecuritySection.svelte';
  import TechStackSection from '#lib/home/TechStackSection.svelte';
  import FaqSection from '#lib/home/FaqSection.svelte';
</script>

<div class="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:py-8">
  <HeroSection />
  <FeatureSection />
  <StepsSection />
  <SecuritySection />
  <TechStackSection />
  <FaqSection />
</div>
