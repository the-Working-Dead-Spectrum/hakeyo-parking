<script setup lang="ts">
import { onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';

definePageMeta({ layout: false });

onMounted(() => {
  void navigateTo('/rapports#transactions');
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background">
    <NuxtLink to="/rapports#transactions" class="text-label-md text-action hover:underline">Aller aux transactions</NuxtLink>
  </div>
</template>
