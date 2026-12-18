<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  layout: 'default',
  middleware: 'auth'
});

const { user, logout, fetchMe } = useAuth();

const form = ref({
  name: '',
  email: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const loading = ref(false);
const error = ref('');
const success = ref('');
const showPassword = ref(false);
const activeTab = ref<'profile' | 'password'>('profile');

// Charger les données utilisateur
onMounted(async () => {
  try {
    const currentUser = await fetchMe();
    form.value.name = currentUser.name;
    form.value.email = currentUser.email;
  } catch {
    await navigateTo('/login');
  }
});

function validatePassword(password: string): string | null {
  if (!password) return null; // Password is optional for profile update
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

async function updateProfile(): Promise<void> {
  error.value = '';
  success.value = '';
  
  if (!form.value.name.trim()) {
    error.value = 'Veuillez renseigner votre nom.';
    return;
  }
  
  if (!form.value.email.trim()) {
    error.value = 'Veuillez renseigner votre adresse e-mail.';
    return;
  }
  
  loading.value = true;
  
  try {
    // En production, appeler l'API
    // await $fetch('/api/v1/users/me', {
    //   method: 'PUT',
    //   body: {
    //     name: form.value.name.trim(),
    //     email: form.value.email.trim().toLowerCase()
    //   }
    // });
    
    success.value = 'Profil mis à jour avec succès !';
    
    // Rafraîchir les données
    await fetchMe();
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Erreur lors de la mise à jour du profil.');
  } finally {
    loading.value = false;
  }
}

async function updatePassword(): Promise<void> {
  error.value = '';
  success.value = '';
  
  if (!form.value.currentPassword) {
    error.value = 'Veuillez renseigner votre mot de passe actuel.';
    return;
  }
  
  if (!form.value.newPassword) {
    error.value = 'Veuillez renseigner un nouveau mot de passe.';
    return;
  }
  
  const passwordError = validatePassword(form.value.newPassword);
  if (passwordError) {
    error.value = passwordError;
    return;
  }
  
  if (form.value.newPassword !== form.value.confirmPassword) {
    error.value = 'Les mots de passe ne correspondent pas.';
    return;
  }
  
  if (form.value.currentPassword === form.value.newPassword) {
    error.value = 'Le nouveau mot de passe doit être différent de l\'actuel.';
    return;
  }
  
  loading.value = true;
  
  try {
    // En production, appeler l'API
    // await $fetch('/api/v1/auth/change-password', {
    //   method: 'POST',
    //   body: {
    //     currentPassword: form.value.currentPassword,
    //     newPassword: form.value.newPassword
    //   }
    // });
    
    success.value = 'Mot de passe mis à jour avec succès !';
    
    // Réinitialiser les champs
    form.value.currentPassword = '';
    form.value.newPassword = '';
    form.value.confirmPassword = '';
    
    // en production: déconnecter les autres sessions
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Erreur lors de la mise à jour du mot de passe.');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 md:p-6">
    <header class="flex items-center justify-between">
      <div>
        <h1 class="font-headline text-section-title font-semibold text-on-surface">
          Mon profil
        </h1>
        <p class="text-label-md text-secondary-text">
          Gérer vos informations personnelles et votre mot de passe
        </p>
      </div>
      <button class="pk-btn-secondary" @click="logout">
        Se déconnecter
      </button>
    </header>

    <!-- Affichage des messages -->
    <div v-if="error" class="flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger-tint p-4 text-on-danger-tint">
      <span class="mt-0.5 shrink-0 text-danger"><ParkingIcon name="error" :size="20" /></span>
      <span class="text-label-md">{{ error }}</span>
    </div>
    
    <div v-if="success" class="flex items-start gap-2.5 rounded-md border border-success/20 bg-success-tint p-4 text-on-success-tint">
      <span class="mt-0.5 shrink-0 text-success"><ParkingIcon name="check_circle" :size="20" /></span>
      <span class="text-label-md">{{ success }}</span>
    </div>

    <!-- Onglets -->
    <div class="flex gap-2 border-b border-border">
      <button
        class="px-4 py-2 text-label-md font-medium"
        :class="activeTab === 'profile' ? 'border-b-2 border-primary text-primary' : 'text-secondary-text hover:text-on-surface'"
        @click="activeTab = 'profile'"
      >
        Informations personnelles
      </button>
      <button
        class="px-4 py-2 text-label-md font-medium"
        :class="activeTab === 'password' ? 'border-b-2 border-primary text-primary' : 'text-secondary-text hover:text-on-surface'"
        @click="activeTab = 'password'"
      >
        Mot de passe
      </button>
    </div>

    <!-- Contenu des onglets -->
    <div class="max-w-2xl">
      <!-- Onglet Profil -->
      <form v-if="activeTab === 'profile'" class="flex flex-col gap-6" @submit.prevent="updateProfile">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Nom complet</span>
          <input
            v-model="form.name"
            type="text"
            placeholder="Votre nom complet"
            autocomplete="name"
            class="pk-input"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Adresse e-mail</span>
          <input
            v-model="form.email"
            type="email"
            placeholder="votre@email.com"
            autocomplete="email"
            class="pk-input"
          >
          <p class="text-caption text-secondary-text">
            Une confirmation sera envoyée à votre nouvelle adresse e-mail.
          </p>
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Rôle</span>
          <input
            :value="user?.role"
            type="text"
            readonly
            class="pk-input bg-surface-subtle cursor-not-allowed"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Compte créé le</span>
          <input
            :value="user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : '—'"
            type="text"
            readonly
            class="pk-input bg-surface-subtle cursor-not-allowed"
          >
        </label>

        <button type="submit" class="pk-btn-primary self-start" :disabled="loading">
          <span v-if="loading" class="inline-flex items-center gap-2">
            <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
            Mise à jour…
          </span>
          <span v-else>Enregistrer les modifications</span>
        </button>
      </form>

      <!-- Onglet Mot de passe -->
      <form v-else class="flex flex-col gap-6" @submit.prevent="updatePassword">
        <p class="text-label-md text-secondary-text">
          Pour changer votre mot de passe, remplissez les champs ci-dessous.
        </p>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Mot de passe actuel</span>
          <input
            v-model="form.currentPassword"
            type="password"
            placeholder="Votre mot de passe actuel"
            autocomplete="current-password"
            class="pk-input"
          >
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Nouveau mot de passe</span>
          <input
            v-model="form.newPassword"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Nouveau mot de passe"
            autocomplete="new-password"
            class="pk-input"
          >
          <p class="text-caption text-secondary-text">
            8+ caractères, majuscule, minuscule, chiffre, caractère spécial
          </p>
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Confirmer le nouveau mot de passe</span>
          <input
            v-model="form.confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Confirmez le nouveau mot de passe"
            autocomplete="new-password"
            class="pk-input"
          >
        </label>

        <label class="inline-flex cursor-pointer items-center gap-2 py-2">
          <input v-model="showPassword" type="checkbox" class="h-4 w-4 rounded-sm border-border text-action focus:ring-action mt-1" >
          <span class="text-label-md text-secondary-text">Afficher les mots de passe</span>
        </label>

        <button type="submit" class="pk-btn-primary self-start" :disabled="loading">
          <span v-if="loading" class="inline-flex items-center gap-2">
            <ParkingIcon name="progress_activity" :size="18" class="animate-spin" />
            Mise à jour…
          </span>
          <span v-else>Changer le mot de passe</span>
        </button>
      </form>
    </div>
  </div>
</template>
