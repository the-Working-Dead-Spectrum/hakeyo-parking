<script setup lang="ts">
import { ref } from 'vue';
import { navigateTo } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';

definePageMeta({ layout: false });

const { authFetch, user, logout } = useAuth();

const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const error = ref('');
const success = ref('');
const loading = ref(false);

async function handleChange(): Promise<void> {
  error.value = '';
  success.value = '';
  
  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    error.value = 'Tous les champs sont requis.';
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    error.value = 'Les mots de passe ne correspondent pas.';
    return;
  }
  if (newPassword.value.length < 6) {
    error.value = 'Le nouveau mot de passe doit contenir au moins 6 caractères.';
    return;
  }
  if (currentPassword.value === newPassword.value) {
    error.value = 'Le nouveau mot de passe doit être différent de l\'actuel.';
    return;
  }
  
  loading.value = true;
  
  try {
    const response = await authFetch('/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: currentPassword.value,
        newPassword: newPassword.value
      })
    });
    
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Erreur lors du changement de mot de passe');
    }
    
    success.value = 'Mot de passe modifié avec succès. Redirection...';
    
    // Refresh user data to clear mustChangePassword flag
    const meResponse = await authFetch('/auth/me');
    if (meResponse.ok) {
      const meData = await meResponse.json();
      user.value = { ...meData, role: meData.role.toLowerCase() };
    } else if (user.value) {
      user.value = { ...user.value, mustChangePassword: false };
    }
    
    setTimeout(() => {
      const targetRoute = user.value?.role === 'agent' ? '/entree' : '/dashboard';
      navigateTo(targetRoute);
    }, 1500);
    
  } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'Erreur lors du changement de mot de passe';
  } finally {
    loading.value = false;
  }
}

function goBack(): void {
  logout();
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

      <div class="flex flex-col gap-2 text-center">
        <p class="font-label text-label-md font-medium text-on-surface">Première connexion détectée</p>
        <p class="text-caption text-secondary-text">Pour votre sécurité, vous devez modifier votre mot de passe initial.</p>
      </div>

      <div v-if="error" role="alert" class="flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger-tint p-3 text-on-danger-tint">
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

      <form class="flex flex-col gap-4" @submit.prevent="handleChange">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Mot de passe actuel *</span>
          <input
            v-model="currentPassword"
            type="password"
            placeholder="••••••••"
            autocomplete="current-password"
            class="pk-input"
            required
          >
        </label>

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
            Modification…
          </span>
          <span v-else class="font-label text-label-lg">Modifier le mot de passe</span>
        </button>
      </form>

      <footer class="flex flex-col gap-3 border-t border-border pt-4 text-caption text-secondary-text">
        <button
          type="button"
          class="pk-btn-outline-sm w-full"
          @click="goBack"
        >
          <ParkingIcon name="logout" :size="18" />
          <span>Se déconnecter</span>
        </button>
      </footer>
    </main>
  </div>
</template>