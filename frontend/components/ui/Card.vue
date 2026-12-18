<script setup lang="ts">
withDefaults(
  defineProps<{
    class?: string;
    padding?: 'none' | 'sm' | 'md' | 'lg';
  }>(),
  { padding: 'md', class: '' }
);

const paddingClasses = { none: '', sm: 'p-3', md: 'p-5', lg: 'p-6' } as const;
</script>

<template>
  <div class="pk-card" :class="[paddingClasses[padding], $props.class]">
    <slot />
  </div>
</template>
