<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { navigateTo, useRoute } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';

definePageMeta({ layout: false });

const route = useRoute();
const { authFetch } = useAuth();

const token = route.query.token as string;
const newPassword = ref('');
const confirmPassword = ref('');
const error = ref('');
const success = ref('');
const loading = ref(false);
const tokenValid = ref(true);

onMounted(async () => {
  if (!token) {
    tokenValid.value = false;
    error.value = 'Jeton de réinitialisation manquant.';
    return;
  }
  
  // Validate token on mount
  try {
    const response = await authFetch(`/auth/validate-reset-token?token=${token}`, {
      method: 'GET'
    });
    if (!response.ok) {
      tokenValid.value = false;
      error.value = 'Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.';
    }
  } catch {
    tokenValid.value = false;
    error.value = 'Impossible de vérifier le lien. Demandez un nouveau lien de réinitialisation.';
  }
});

async function handleReset(): Promise<void> {
  error.value = '';
  success.value = '';
  
  if (!token) {
    error.value = 'Jeton manquant.';
    return;
  }
  if (!newPassword.value || !confirmPassword.value) {
    error.value = 'Tous les champs sont requis.';
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    error.value = 'Les mots de passe ne correspondent pas.';
    return;
  }
  if (newPassword.value.length < 6) {
    error.value = 'Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }
  
  loading.value = true;
  
  try {
    const response = await authFetch('/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword: newPassword.value })
    });
    
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Erreur lors de la réinitialisation');
    }
    
    success.value = 'Mot de passe réinitialisé avec succès. Redirection vers la connexion...';
    
    setTimeout(() => {
      navigateTo('/login');
    }, 2000);
    
  } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'Erreur lors de la réinitialisation du mot de passe';
  } finally {
    loading.value = false;
  }
}

function goLogin(): void {
  navigateTo('/login');
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-on-background">
    <main class="flex w-full max-w-md flex-col gap-6 rounded-lg border border-border bg-surface p-8">
      <header class="flex flex-col gap-2 border-b border-border pb-5">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-md bg-primary font-headline text-section-title font-bold text-on-primary">H</div>
          <div>
            <h1 class="font-headline text-headline-lg font-semibold tracking-tight text-on-surface">HAKEYO - Parking</h1>
            <p class="text-label-md text-secondary-text">Gestion du stationnement</p>
          </div>
        </div>
      </header>

      <div v-if="!tokenValid" class="flex flex-col gap-2 text-center">
        <p class="font-label text-label-md font-medium text-on-surface">Lien invalide</p>
        <p class="text-caption text-danger">{{ error }}</p>
      </div>

      <div v-else class="flex flex-col gap-2 text-center">
        <p class="font-label text-label-md font-medium text-on-surface">Nouveau mot de passe</p>
        <p class="text-caption text-secondary-text">Votre mot de passe doit contenir au moins 6 caractères.</p>
      </div>

      <div v-if="error && tokenValid" role="alert" class="flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger-tint p-3 text-on-danger-tint">
        <span class="mt-0.5 shrink-0 text-danger"><ParkingIcon name="error" :size="18" /></span>
        <div class="flex flex-col gap-0.5">
          <span class="font-label text-label-md font-medium">Erreur</span>
          <span class="text-caption">{{ error }}</span>
        </div>
      </div>

      <div v-if="success" role="status" class="flex items-start gap-2.5 rounded-md border border-success/30 bg-success-tint p-3 text-on-success-tint">
        <span class="mt-0.5 shrink-0 text-success"><ParkingIcon name="check_circle" :size="18" /></span>
        <div class="flex flex-col gap-0.5">
          <span class="font-label text-label-md font-medium">Succès</span>
          <span class="text-caption">{{ success }}</span>
        </div>
      </div>

      <form v-if="tokenValid && !success" class="flex flex-col gap-4" @submit.prevent="handleReset">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Nouveau mot de passe *</span>
          <input
            v-model="newPassword"
            type="password"
            placeholder="••••••••"
            autocomplete="new-password"
            class="pk-input"
            required
            minlength="6"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Confirmer le nouveau mot de passe *</span>
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="••••••••"
            autocomplete="new-password"
            class="pk-input"
            required
            minlength="6"
          >
        </label>

        <button type="submit" class="pk-btn-primary mt-2 w-full" :disabled="loading">
          <span v-if="loading" class="inline-flex items-center gap-2">
            <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
            Réinitialisation…
          </span>
          <span v-else class="font-label text-label-lg">Réinitialiser le mot de passe</span>
        </button>
      </form>

      <footer class="flex flex-col gap-3 border-t border-border pt-4 text-caption text-secondary-text">
        <button
          type="button"
          class="pk-btn-outline-sm w-full"
          @click="goLogin"
        >
          <ParkingIcon name="arrow_back" :size="18" />
          <span>Retour à la connexion</span>
        </button>
      </footer>
    </main>
  </div>
</template>