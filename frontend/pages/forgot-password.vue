<script setup lang="ts">
import { ref } from 'vue';
import { navigateTo } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';

definePageMeta({ layout: false });

const { authFetch } = useAuth();

const email = ref('');
const error = ref('');
const success = ref('');
const loading = ref(false);
const submitted = ref(false);

async function handleRequest(): Promise<void> {
  error.value = '';
  success.value = '';
  
  if (!email.value.trim()) {
    error.value = 'L\'adresse e-mail est requise.';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Format d\'e-mail invalide.';
    return;
  }
  
  loading.value = true;
  
  try {
    await authFetch('/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value.trim().toLowerCase() })
    });
    
    // Always return success to prevent email enumeration
    submitted.value = true;
    success.value = 'Si ce compte existe, un lien de réinitialisation a été envoyé à cette adresse e-mail.';
    
  } catch (err: unknown) {
    // Still show success message to prevent email enumeration
    submitted.value = true;
    success.value = 'Si ce compte existe, un lien de réinitialisation a été envoyé à cette adresse e-mail.';
    console.error('Forgot password error:', err);
  } finally {
    loading.value = false;
  }
}

function goBack(): void {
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

      <div class="flex flex-col gap-2 text-center">
        <p class="font-label text-label-md font-medium text-on-surface">Réinitialisation du mot de passe</p>
        <p class="text-caption text-secondary-text">
          Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.
        </p>
      </div>

      <div v-if="error && !submitted" role="alert" class="flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger-tint p-3 text-on-danger-tint">
        <span class="mt-0.5 shrink-0 text-danger"><ParkingIcon name="error" :size="18" /></span>
        <div class="flex flex-col gap-0.5">
          <span class="font-label text-label-md font-medium">Erreur</span>
          <span class="text-caption">{{ error }}</span>
        </div>
      </div>

      <div v-if="success" role="status" class="flex items-start gap-2.5 rounded-md border border-success/30 bg-success-tint p-3 text-on-success-tint">
        <span class="mt-0.5 shrink-0 text-success"><ParkingIcon name="check_circle" :size="18" /></span>
        <div class="flex flex-col gap-0.5">
          <span class="font-label text-label-md font-medium">{{ submitted ? 'Demande envoyée' : 'Succès' }}</span>
          <span class="text-caption">{{ success }}</span>
        </div>
      </div>

      <form v-if="!submitted" class="flex flex-col gap-4" @submit.prevent="handleRequest">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Adresse e-mail *</span>
          <input
            v-model="email"
            type="email"
            placeholder="Ex : agent@hakeyo.com"
            autocomplete="email"
            class="pk-input"
            required
          >
        </label>

        <button type="submit" class="pk-btn-primary mt-2 w-full" :disabled="loading">
          <span v-if="loading" class="inline-flex items-center gap-2">
            <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
            Envoi du lien…
          </span>
          <span v-else class="font-label text-label-lg">Envoyer le lien de réinitialisation</span>
        </button>
      </form>

      <div v-if="submitted" class="flex flex-col gap-3 border-t border-border pt-4 text-center">
        <p class="text-caption text-secondary-text">Le lien expire dans 1 heure. Il ne peut être utilisé qu'une seule fois.</p>
        <button
          type="button"
          class="pk-btn-outline w-full"
          @click="goBack"
        >
          <ParkingIcon name="arrow_back" :size="18" />
          <span>Retour à la connexion</span>
        </button>
      </div>

      <footer class="flex flex-col gap-3 border-t border-border pt-4 text-caption text-secondary-text">
        <button
          type="button"
          class="pk-btn-outline-sm w-full"
          @click="goBack"
        >
          <ParkingIcon name="arrow_back" :size="18" />
          <span>Retour à la connexion</span>
        </button>
      </footer>
    </main>
  </div>
</template>