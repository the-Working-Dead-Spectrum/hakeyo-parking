<script setup lang="ts">
import { onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';

definePageMeta({ layout: false });

onMounted(() => {
  void navigateTo('/rapports');
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background">
    <NuxtLink to="/rapports" class="text-label-md text-action hover:underline">Aller aux rapports et transactions</NuxtLink>
  </div>
</template>
