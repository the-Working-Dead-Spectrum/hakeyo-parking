<script setup lang="ts">
import { onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';

definePageMeta({ layout: false });

onMounted(() => {
  void navigateTo('/parametres#utilisateurs');
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background">
    <NuxtLink to="/parametres#utilisateurs" class="text-label-md text-action hover:underline">Aller aux utilisateurs</NuxtLink>
  </div>
</template>
