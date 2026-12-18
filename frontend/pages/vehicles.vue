<script setup lang="ts">
import { onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';

definePageMeta({ layout: false });

onMounted(() => {
  void navigateTo('/vehicules');
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background">
    <NuxtLink to="/vehicules" class="text-label-md text-action hover:underline">Aller aux véhicules présents</NuxtLink>
  </div>
</template>
