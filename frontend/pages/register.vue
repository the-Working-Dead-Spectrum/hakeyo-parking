<script setup lang="ts">
import { ref } from 'vue';
import { navigateTo } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';

definePageMeta({ layout: false });

const { isAuthenticated } = useAuth();

// Si déjà authentifié, rediriger
if (isAuthenticated.value) {
  await navigateTo('/dashboard');
}

const form = ref({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false
});

const error = ref('');
const loading = ref(false);
const showPassword = ref(false);
const passwordStrength = ref(0);

// Vérification de la force du mot de passe
function checkPasswordStrength(password: string): number {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^a-zA-Z0-9]/.test(password)) strength++;
  return strength;
}

function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères';
  if (!/[a-z]/.test(password)) return 'Doit contenir au moins une lettre minuscule';
  if (!/[A-Z]/.test(password)) return 'Doit contenir au moins une lettre majuscule';
  if (!/[0-9]/.test(password)) return 'Doit contenir au moins un chiffre';
  if (!/[^a-zA-Z0-9]/.test(password)) return 'Doit contenir au moins un caractère spécial';
  return null;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'data' in err) {
    const data = (err as { data?: unknown }).data;
    if (data && typeof data === 'object') {
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string') return message;
      if (Array.isArray(message)) return message.map(String).join('; ');
    }
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

async function handleRegister(): Promise<void> {
  error.value = '';
  
  // Validation
  if (!form.value.name.trim()) {
    error.value = 'Veuillez renseigner votre nom complet.';
    return;
  }
  
  if (!form.value.email.trim()) {
    error.value = 'Veuillez renseigner votre adresse e-mail.';
    return;
  }
  
  if (!validateEmail(form.value.email)) {
    error.value = 'Adresse e-mail invalide.';
    return;
  }
  
  if (!form.value.password) {
    error.value = 'Veuillez renseigner un mot de passe.';
    return;
  }
  
  const passwordError = validatePassword(form.value.password);
  if (passwordError) {
    error.value = passwordError;
    return;
  }
  
  if (form.value.password !== form.value.confirmPassword) {
    error.value = 'Les mots de passe ne correspondent pas.';
    return;
  }
  
  if (!form.value.acceptTerms) {
    error.value = 'Vous devez accepter les conditions d\'utilisation.';
    return;
  }
  
  loading.value = true;
  
  try {
    await $fetch('/api/v1/auth/signup', {
      method: 'POST',
      body: {
        name: form.value.name.trim(),
        email: form.value.email.trim().toLowerCase(),
        password: form.value.password
      }
    });
    
    error.value = '';
    alert('Inscription réussie ! Un e-mail de confirmation vous a été envoyé.');
    await navigateTo('/login');
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Une erreur est survenue lors de l\'inscription.');
  } finally {
    loading.value = false;
  }
}

// Mettre à jour la force du mot de passe
watch(() => form.value.password, (password) => {
  passwordStrength.value = checkPasswordStrength(password);
});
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
              <p class="text-label-md text-secondary-text">Créer un compte</p>
            </div>
          </div>
        </div>
      </header>

      <div
        v-if="error"
        role="alert"
        class="flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger-tint p-3 text-on-danger-tint"
      >
        <span class="mt-0.5 shrink-0 text-danger"><ParkingIcon name="error" :size="18" /></span>
        <div class="flex flex-col gap-0.5">
          <span class="font-label text-label-md font-medium">Erreur d'inscription</span>
          <span class="text-caption">{{ error }}</span>
        </div>
      </div>

      <form class="flex flex-col gap-4" @submit.prevent="handleRegister">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Nom complet</span>
          <input
            v-model="form.name"
            type="text"
            placeholder="Ex : Jean Dupont"
            autocomplete="name"
            class="pk-input"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Adresse e-mail</span>
          <input
            v-model="form.email"
            type="email"
            placeholder="Ex : jean@entreprise.com"
            autocomplete="email"
            class="pk-input"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Mot de passe</span>
          <div class="relative flex items-center">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="••••••••"
              class="pk-input pr-11"
              @input="passwordStrength = checkPasswordStrength(form.password)"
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
          <div class="mt-1 flex gap-1">
            <div
              v-for="i in [1, 2, 3, 4, 5]"
              :key="i"
              class="h-1 flex-1 rounded-sm"
              :class="i <= passwordStrength ? 'bg-success' : 'bg-border'"
            />
          </div>
          <p class="text-caption text-secondary-text">
            8+ caractères, majuscule, minuscule, chiffre, caractère spécial
          </p>
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Confirmer le mot de passe</span>
          <input
            v-model="form.confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            placeholder="••••••••"
            class="pk-input"
          >
        </label>

        <label class="inline-flex cursor-pointer items-start gap-2 py-2">
          <input v-model="form.acceptTerms" type="checkbox" class="h-4 w-4 rounded-sm border-border text-action focus:ring-action mt-1" >
          <span class="text-label-md text-secondary-text">
            J'accepte les Conditions d'utilisation et la Politique de confidentialité
          </span>
        </label>

        <button type="submit" class="pk-btn-primary mt-2 w-full" :disabled="loading">
          <span v-if="loading" class="inline-flex items-center gap-2">
            <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
            Inscription…
          </span>
          <span v-else class="font-label text-label-lg">Créer un compte</span>
        </button>
      </form>

      <footer class="flex items-center justify-center gap-2 border-t border-border pt-4 text-caption text-secondary-text">
        <span>Déjà un compte ?</span>
        <NuxtLink to="/login" class="text-primary underline">Se connecter</NuxtLink>
      </footer>
    </main>
  </div>
</template>
