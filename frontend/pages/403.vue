<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';
import { navigateTo } from 'nuxt/app';

const { logout } = useAuth();

function goHome(): void {
  navigateTo('/entree');
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background px-4">
    <div class="text-center max-w-md">
      <div class="mb-6 text-primary">
        <ParkingIcon name="block" :size="64" />
      </div>
      <h1 class="mb-2 font-headline text-headline-lg font-semibold text-on-background">
        Accès refusé
      </h1>
      <p class="mb-6 text-body-md text-secondary-text">
        Vous n'avez pas les permissions nécessaires pour accéder à cette page.
      </p>
      <div class="flex flex-col gap-3">
        <button
          type="button"
          class="pk-btn-primary h-11"
          @click="goHome"
        >
          <ParkingIcon name="home" :size="18" />
          <span>Retour à l'accueil</span>
        </button>
        <button
          type="button"
          class="pk-btn-outline h-11"
          @click="logout"
        >
          <ParkingIcon name="logout" :size="18" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </div>
  </div>
</template>