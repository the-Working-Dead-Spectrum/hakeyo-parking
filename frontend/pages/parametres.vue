<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { formatShortDateTime, useParkingStore } from '~/composables/useParking';
import { useAuth } from '~/composables/useAuth';

definePageMeta({ middleware: 'auth-role' });

const store = useParkingStore();
const { authFetch } = useAuth();

onMounted(() => {
  store.fetchUsers();
});

const showUserForm = ref(false);
const newUserEmail = ref('');
const newUserName = ref('');
const newUserRole = ref('agent');
const userMessage = ref('');
const isUserError = ref(false);

const siteNameInput = ref(store.siteName.value);
const tarifInput = ref(store.tarif.value);
const homeScreen = ref('Tableau de bord');
const settingsMessage = ref('');

function addAudit(title: string): void {
  store.audit.value = [
    { title, by: 'Par K. Konan (Superviseur)', when: formatShortDateTime(new Date()) },
    ...store.audit.value
  ];
}

function toggleUser(login: string): void {
  const user = store.users.value.find(u => u.login === login);
  if (!user) return;
  user.active = !user.active;
  addAudit(`${user.active ? 'Activation' : 'Désactivation'} compte ${login}`);
}

function generateDefaultPassword(name: string): string {
  const base = name.replace(/\s+/g, '').toLowerCase() || 'hakeyo';
  if (base.length >= 6) return base;
  return `${base}${'hak2024'.slice(0, 6 - base.length)}`;
}

function getErrorStatus(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const candidate = err as { statusCode?: unknown; status?: unknown };
  const value = candidate.statusCode ?? candidate.status;
  return typeof value === 'number' ? value : undefined;
}

async function createUser(): Promise<void> {
  const email = newUserEmail.value.trim().toLowerCase();
  const name = newUserName.value.trim();
  const role = newUserRole.value;

  if (!email || !name) {
    userMessage.value = 'E-mail et nom complet sont requis.';
    isUserError.value = true;
    return;
  }

  const defaultPassword = generateDefaultPassword(name);

  try {
    const response = await authFetch('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: defaultPassword, name, role })
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null) as { message?: string } | null;
      const error = new Error(errorBody?.message || "Erreur lors de la création de l'utilisateur.") as Error & { status?: number; statusCode?: number };
      error.status = response.status;
      error.statusCode = response.status;
      throw error;
    }

    addAudit(`Création compte ${email}`);
    userMessage.value = `Utilisateur ${name} (${email}) créé. Mot de passe par défaut : ${defaultPassword} (à changer à la 1ère connexion)`;
    isUserError.value = false;
    newUserEmail.value = '';
    newUserName.value = '';
    showUserForm.value = false;
    await store.fetchUsers();
  } catch (err: unknown) {
    const status = getErrorStatus(err);
    if (status === 409) {
      userMessage.value = 'Cet email est déjà utilisé.';
    } else if (status === 403) {
      userMessage.value = 'Permission refusée.';
    } else {
      userMessage.value = 'Erreur lors de la création de l\'utilisateur.';
    }
    isUserError.value = true;
    console.error('Error creating user:', err);
  }
}

function saveSettings(): void {
  const tarif = Number(tarifInput.value);
  if (siteNameInput.value.trim()) store.siteName.value = siteNameInput.value.trim();
  if (Number.isFinite(tarif) && tarif > 0) store.tarif.value = tarif;
  addAudit('Modification des paramètres du parc');
  settingsMessage.value = 'Paramètres enregistrés.';
}
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-lg-mobile font-semibold text-on-background md:text-headline-lg">
          Paramètres et gestion des utilisateurs
        </h1>
        <p class="hidden text-body-md text-on-background md:block">
          Configuration du parc, gestion des comptes et journal d'audit administratif.
        </p>
      </div>
      <button type="button" class="pk-btn-primary-sm h-10" @click="showUserForm = !showUserForm">
        <ParkingIcon name="person_add" :size="18" />
        <span>Nouvel utilisateur</span>
      </button>
    </div>

    <p v-if="userMessage" role="status" :class="isUserError ? 'rounded-md border border-danger/30 bg-danger-tint p-3 text-label-md text-on-danger-tint' : 'rounded-md border border-success/30 bg-success-tint p-3 text-label-md text-on-success-tint'">
      {{ userMessage }}
    </p>

    <form
      v-if="showUserForm"
      class="pk-panel"
      aria-label="Créer un nouvel utilisateur"
      @submit.prevent="createUser"
    >
      <h2 class="font-headline text-section-title font-semibold text-on-surface">Nouvel utilisateur</h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">E-mail *</span>
          <input v-model="newUserEmail" type="email" placeholder="Ex : f.diallo@hakeyo.com" class="pk-input" >
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="pk-label">Nom complet *</span>
          <input v-model="newUserName" type="text" placeholder="Ex : Fatou Diallo" class="pk-input" >
        </label>
        <label class="flex flex-col gap-1.5 sm:col-span-2">
          <span class="pk-label">Rôle</span>
<select v-model="newUserRole" class="pk-input">
            <option value="agent">Agent</option>
            <option value="supervisor">Superviseur</option>
            <option value="admin">Administrateur</option>
          </select>
        </label>
        <p class="sm:col-span-2 text-caption text-secondary-text">
          <ParkingIcon name="info" :size="14" class="inline-block mr-1" />
          Le mot de passe par défaut est généré à partir du nom complet sans espaces en minuscules, avec un minimum de 6 caractères (ex : fatoudiallo).
          L'utilisateur devra le modifier à sa première connexion.
        </p>
      </div>
      <div class="flex justify-end gap-3">
        <button type="button" class="pk-btn-outline-sm h-10" @click="showUserForm = false">Annuler</button>
        <button type="submit" class="pk-btn-primary-sm h-10">Créer l'utilisateur</button>
      </div>
    </form>

    <section id="utilisateurs" class="pk-card scroll-mt-20 overflow-hidden">
      <header class="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2 class="font-headline text-section-title font-semibold text-on-surface">Utilisateurs et rôles</h2>
        <span class="text-caption tabular-nums text-secondary-text">{{ store.users.value.length }} comptes enregistrés</span>
      </header>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead class="border-b border-border bg-background">
            <tr>
              <th scope="col" class="pk-th">Nom complet</th>
              <th scope="col" class="pk-th">Identifiant</th>
              <th scope="col" class="pk-th">Rôle</th>
              <th scope="col" class="pk-th">Statut</th>
              <th scope="col" class="pk-th text-right">Activation</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="user in store.users.value" :key="user.login" class="hover:bg-background">
              <td class="pk-td font-medium">{{ user.name }}</td>
              <td class="pk-td font-mono text-mono-sm text-secondary-text">{{ user.login }}</td>
              <td class="pk-td">{{ user.role }}</td>
              <td class="pk-td">
                <UiBadge :status="user.active ? 'Actif' : 'Désactivé'" />
              </td>
              <td class="pk-td text-right">
                <button
                  v-if="user.active"
                  type="button"
                  class="rounded-sm border border-border bg-surface px-3 py-1 text-caption text-on-surface hover:bg-surface-subtle"
                  :aria-label="`Désactiver le compte ${user.login}`"
                  @click="toggleUser(user.login)"
                >
                  Désactiver
                </button>
                <button
                  v-else
                  type="button"
                  class="rounded-sm bg-action px-3 py-1 text-caption text-on-action hover:bg-action-hover"
                  :aria-label="`Activer le compte ${user.login}`"
                  @click="toggleUser(user.login)"
                >
                  Activer
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <section class="pk-panel lg:col-span-6">
        <h2 class="font-headline text-section-title font-semibold text-on-surface">Informations du parc et tarification</h2>
        <form class="flex flex-col gap-4" @submit.prevent="saveSettings">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Nom du site</span>
              <input v-model="siteNameInput" type="text" class="pk-input" >
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Tarif par 24h entamée (FCFA)</span>
              <input v-model.number="tarifInput" type="number" min="0" class="pk-input font-mono tabular-nums" >
            </label>
          </div>
          <label class="flex flex-col gap-1.5">
            <span class="pk-label">Écran d'accueil par défaut</span>
            <select v-model="homeScreen" class="pk-input">
              <option>Tableau de bord</option>
              <option>Nouvelle entrée</option>
              <option>Véhicules présents</option>
            </select>
          </label>
          <p v-if="settingsMessage" role="status" class="text-label-md text-on-success-tint">{{ settingsMessage }}</p>
          <div class="flex justify-end pt-2">
            <button type="submit" class="pk-btn-primary-sm h-10">Enregistrer les paramètres</button>
          </div>
        </form>
      </section>

      <section class="pk-panel lg:col-span-6">
        <h2 class="font-headline text-section-title font-semibold text-on-surface">Journal d'audit récent</h2>
        <ul class="flex flex-col divide-y divide-border text-body-md">
          <li v-for="entry in store.audit.value" :key="`${entry.title}-${entry.when}`" class="flex items-start justify-between gap-3 py-2.5">
            <div>
              <p class="font-medium text-on-surface">{{ entry.title }}</p>
              <p class="text-caption text-secondary-text">{{ entry.by }}</p>
            </div>
            <span class="text-caption tabular-nums text-secondary-text">{{ entry.when }}</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
