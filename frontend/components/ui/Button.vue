<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    type?: 'button' | 'submit' | 'reset';
    class?: string;
  }>(),
  { variant: 'primary', size: 'md', disabled: false, loading: false, type: 'button', class: '' }
);

const baseClass = computed(() => {
  if (props.variant === 'outline') return props.size === 'sm' ? 'pk-btn-outline-sm' : 'pk-btn-outline';
  if (props.variant === 'ghost')
    return 'inline-flex items-center justify-center gap-2 rounded-md px-3 font-label text-label-md font-medium text-on-surface hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50';
  if (props.size === 'sm') return 'pk-btn-primary-sm';
  return 'pk-btn-primary';
});
</script>

<template>
  <button
    :type="props.type"
    :disabled="props.disabled || props.loading"
    :class="[baseClass, props.class]"
  >
    <span v-if="props.loading" class="inline-flex items-center gap-2">
      <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
      <slot>Chargement…</slot>
    </span>
    <slot v-else />
  </button>
</template>
