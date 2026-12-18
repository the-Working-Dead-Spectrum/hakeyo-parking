<script setup lang="ts">
import { onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';

definePageMeta({ layout: false });

onMounted(() => {
  void navigateTo('/ticket');
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background">
    <NuxtLink to="/ticket" class="text-label-md text-action hover:underline">Aller au ticket de stationnement</NuxtLink>
  </div>
</template>
