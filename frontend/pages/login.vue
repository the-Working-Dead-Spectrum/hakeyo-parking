<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';

definePageMeta({ layout: false });

const route = useRoute();
const { login } = useAuth();

const identifiant = ref('');
const password = ref('');
const showPassword = ref(false);
const remember = ref(true);
const error = ref('');
const loading = ref(false);
const online = ref(true);

function updateOnline(): void {
  online.value = navigator.onLine;
}

onMounted(() => {
  updateOnline();
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);
});

onUnmounted(() => {
  window.removeEventListener('online', updateOnline);
  window.removeEventListener('offline', updateOnline);
});

  async function handleLogin(): Promise<void> {
    error.value = '';
    if (!navigator.onLine) {
      error.value = 'Hors connexion. La connexion nécessite un réseau.';
      return;
    }
    if (!identifiant.value.trim() || !password.value) {
      error.value = 'Veuillez renseigner identifiant et mot de passe.';
      return;
    }
    loading.value = true;
    try {
      const redirect = Array.isArray(route.query.redirect) ? route.query.redirect[0] : route.query.redirect;
      await login(identifiant.value.trim(), password.value, remember.value, redirect as string | undefined);
      // La redirection est gérée dans useAuth.login() (mustChangePassword, puis redirect, puis rôle)
    } catch {
      error.value = 'Identifiant ou mot de passe incorrect.';
    } finally {
      loading.value = false;
    }
  }
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-on-background">
    <main class="flex w-full max-w-md flex-col gap-6 rounded-lg border border-border bg-surface p-8">
      <header class="flex flex-col gap-2 border-b border-border pb-5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-md bg-primary font-headline text-section-title font-bold text-on-primary">H</div>
            <div>
              <h1 class="font-headline text-headline-lg font-semibold tracking-tight text-on-surface">HAKEYO - Parking</h1>
              <p class="text-label-md text-secondary-text">Gestion du stationnement</p>
            </div>
          </div>
          <span
            class="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1"
            :class="online ? 'bg-success-tint text-on-success-tint' : 'bg-warning-tint text-on-warning-tint'"
            role="status"
          >
            <span class="h-1.5 w-1.5 rounded-full" :class="online ? 'bg-success' : 'bg-warning'" aria-hidden="true" />
            <span class="font-caption text-caption font-medium">{{ online ? 'En ligne' : 'Hors connexion' }}</span>
          </span>
        </div>
      </header>

      <div
        v-if="error"
        role="alert"
        class="flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger-tint p-3 text-on-danger-tint"
      >
        <span class="mt-0.5 shrink-0 text-danger"><ParkingIcon name="error" :size="18" /></span>
        <div class="flex flex-col gap-0.5">
          <span class="font-label text-label-md font-medium">Connexion impossible</span>
          <span class="text-caption">{{ error }}</span>
        </div>
      </div>

      <form class="flex flex-col gap-4" @submit.prevent="handleLogin">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Identifiant ou e-mail</span>
          <input
            v-model="identifiant"
            type="text"
            placeholder="Ex : admin@hakeyo.com"
            autocomplete="username"
            class="pk-input"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Mot de passe</span>
          <div class="relative flex items-center">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="••••••••"
              class="pk-input pr-11"
            >
            <button
              type="button"
              class="absolute right-2 flex h-8 w-8 items-center justify-center rounded-sm text-secondary-text hover:bg-surface-subtle hover:text-on-surface focus:ring-2 focus:ring-primary focus:outline-none"
              :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              @click="showPassword = !showPassword"
            >
              <ParkingIcon :name="showPassword ? 'visibility_off' : 'visibility'" :size="18" />
            </button>
          </div>
        </label>

        <div class="flex items-center justify-between pt-1">
          <label class="inline-flex cursor-pointer items-center gap-2">
            <input v-model="remember" type="checkbox" class="h-4 w-4 rounded-sm border-border text-action focus:ring-action" >
            <span class="text-label-md text-secondary-text">Maintenir la session sur ce poste</span>
          </label>
        </div>

        <button type="submit" class="pk-btn-primary mt-2 w-full" :disabled="loading">
          <span v-if="loading" class="inline-flex items-center gap-2">
            <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
            Connexion…
          </span>
          <span v-else class="font-label text-label-lg">Se connecter</span>
        </button>
      </form>

      <footer class="flex flex-col gap-3 border-t border-border pt-4 text-caption text-secondary-text">
        <div class="flex items-center justify-between">
          <span>HAKEYO</span>
          <span>PWA v2.4 · Mode hors ligne actif</span>
        </div>
        <div class="flex items-center justify-center gap-4">
          <NuxtLink to="/forgot-password" class="text-primary underline">Mot de passe oublié ?</NuxtLink>
        </div>
      </footer>
    </main>
  </div>
</template>