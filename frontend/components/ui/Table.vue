<script setup lang="ts">
defineProps<{
  class?: string;
}>();
</script>

<template>
  <section class="pk-card overflow-hidden" :class="$props.class">
    <slot name="toolbar" />
    <div class="overflow-x-auto">
      <table class="w-full border-collapse text-left">
        <thead class="border-b border-border bg-background">
          <slot name="header" />
        </thead>
        <tbody class="divide-y divide-border">
          <slot />
          <slot name="empty" />
        </tbody>
      </table>
    </div>
    <slot name="footer" />
  </section>
</template>
