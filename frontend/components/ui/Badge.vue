<script setup lang="ts">
import { computed } from 'vue';
import type { SessionStatus } from '~/composables/useParking';

const props = withDefaults(
  defineProps<{
    status?: SessionStatus | 'Actif' | 'Désactivé';
    variant?: 'success' | 'warning' | 'danger' | 'primary' | 'subtle';
  }>(),
  { variant: 'primary', status: undefined }
);

const variantClass = computed(() => {
  if (props.status === 'Confirmé' || props.status === 'Actif') return 'pk-badge-success';
  if (props.status === 'Provisoire') return 'pk-badge-warning';
  if (props.status === 'Conflit') return 'pk-badge-danger';
  if (props.status === 'Désactivé') return 'pk-badge-subtle';
  const map = {
    success: 'pk-badge-success',
    warning: 'pk-badge-warning',
    danger: 'pk-badge-danger',
    primary: 'pk-badge-primary',
    subtle: 'pk-badge-subtle'
  } as const;
  return map[props.variant];
});
</script>

<template>
  <span class="pk-badge" :class="variantClass">
    <slot>{{ status }}</slot>
  </span>
</template>
