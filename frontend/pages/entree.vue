<script setup lang="ts">
import { computed, ref } from 'vue';
import { navigateTo } from 'nuxt/app';
import { useAuth } from '~/composables/useAuth';
import {
  formatFCFA,
  normalizePlate,
  useParkingStore,
  type SessionStatus
} from '~/composables/useParking';

const store = useParkingStore();
const { user } = useAuth();

const plate = ref('');
const driverPhone = ref('');
const plateError = ref('');
const lastEntry = ref<{ plate: string; sessionRef: string; time: string } | null>(null);
const latestEntries = ref<{ plate: string; label: string; status: SessionStatus }[]>([]);

const successMessage = computed(() => {
  if (!lastEntry.value) return '';
  return `Entrée enregistrée : ${lastEntry.value.plate} (Session ${lastEntry.value.sessionRef}) à ${lastEntry.value.time}.`;
});

function resetForm(): void {
  plate.value = '';
  driverPhone.value = '';
  plateError.value = '';
}

async function submitEntry(): Promise<void> {
  const normalized = normalizePlate(plate.value);
  if (!normalized) {
    plateError.value = 'Immatriculation requise.';
    return;
  }
  if (!driverPhone.value.trim()) {
    plateError.value = 'Numéro de téléphone du chauffeur requis.';
    return;
  }
  if (store.findVehicle(normalized)) {
    plateError.value = 'Ce véhicule est déjà présent dans le parc.';
    return;
  }
  plateError.value = '';
  const vehicle = await store.addEntry({
    plate: normalized,
    driverPhone: driverPhone.value.trim()
  });
  const time = vehicle.entryLabel.split(' ')[1] ?? '';
  lastEntry.value = { plate: vehicle.plate, sessionRef: vehicle.sessionRef, time };
  latestEntries.value = [
    { plate: vehicle.plate, label: `${vehicle.type} · ${time}`, status: vehicle.status },
    ...latestEntries.value
  ].slice(0, 3);
  plate.value = '';
  driverPhone.value = '';
}
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-6">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-lg-mobile font-semibold text-on-background md:text-headline-lg">Nouvelle entrée</h1>
        <p class="hidden text-body-md text-on-background md:block">Enregistrement rapide d'un véhicule à l'entrée du parc.</p>
      </div>
      <span class="pt-1 text-caption tabular-nums text-on-background md:hidden">{{ formatFCFA(store.tarif.value) }} / 24h</span>
    </div>

    <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <section class="pk-card flex flex-col gap-4 p-4 md:gap-5 md:p-6 lg:col-span-8">
        <div
          v-if="lastEntry"
          role="status"
          class="flex items-start gap-2 rounded-md border border-success/30 bg-success-tint p-3 text-on-success-tint md:items-center md:justify-between md:p-3.5"
        >
          <div class="flex items-center gap-2.5">
            <span class="shrink-0 text-success"><ParkingIcon name="check_circle" :size="20" /></span>
            <span class="hidden font-label text-label-md font-medium md:inline">
              {{ successMessage }}
            </span>
            <span class="text-caption md:hidden">
              Véhicule <strong class="font-mono">{{ lastEntry.plate }}</strong>
              enregistré{{ store.online.value ? '' : ' en file locale' }} ({{ store.online.value ? 'Confirmé' : 'Provisoire' }}).
            </span>
          </div>
          <span class="hidden text-caption font-medium text-on-success-tint md:block">Prêt pour le suivant</span>
        </div>

        <form class="flex flex-col gap-4 md:gap-5" @submit.prevent="submitEntry">
          <div class="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Immatriculation *</span>
              <input
                id="plate"
                v-model="plate"
                type="text"
                required
                placeholder="EX : AB 1234 CI"
                class="pk-input-lg"
                @input="plateError = ''"
              >
              <p v-if="plateError" role="alert" class="text-caption text-danger">{{ plateError }}</p>
              <p v-else class="pk-hint hidden md:block">Identifiant principal de recherche · Mise en majuscules automatique</p>
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Téléphone du chauffeur *</span>
              <input
                v-model="driverPhone"
                type="tel"
                placeholder="EX : +225 07 00 00 00"
                class="pk-input-lg"
                @input="plateError = ''"
              >
            </label>
          </div>

          <div class="flex items-center justify-end gap-3 border-t border-border pt-4 md:pt-2">
            <button type="button" class="pk-btn-outline hidden md:inline-flex" @click="resetForm">Réinitialiser</button>
            <button type="submit" class="pk-btn-primary h-12 w-full md:h-11 md:w-auto md:px-6">Enregistrer l'entrée</button>
          </div>
        </form>
      </section>

      <aside class="hidden flex-col gap-4 lg:col-span-4 lg:flex">
        <section class="pk-panel">
          <h2 class="font-headline text-section-title font-semibold text-on-surface">État du parc</h2>
          <div class="flex items-center justify-between border-b border-border py-2">
            <span class="text-body-md text-secondary-text">Véhicules présents</span>
            <span class="font-amount text-section-title font-semibold tabular-nums text-on-surface">{{ store.vehicles.value.length }}</span>
          </div>
          <div class="flex items-center justify-between border-b border-border py-2">
            <span class="text-body-md text-secondary-text">Tarif appliqué</span>
            <span class="font-label text-label-lg font-semibold tabular-nums text-on-surface">{{ formatFCFA(store.tarif.value) }} / 24h</span>
          </div>
          <div class="flex items-center justify-between pt-1">
            <span class="text-body-md text-secondary-text">Agent en poste</span>
            <span class="font-label text-label-md font-medium text-on-surface">{{ user?.name || 'Agent en poste' }}</span>
          </div>
        </section>

        <section class="pk-panel">
          <h2 class="font-headline text-section-title font-semibold text-on-surface">Dernières entrées</h2>
          <ul class="divide-y divide-border">
            <li v-for="entry in latestEntries" :key="entry.plate" class="flex items-center justify-between py-2.5">
              <div>
                <p class="font-mono text-mono-md tabular-nums text-on-surface">{{ entry.plate }}</p>
                <p class="text-caption text-secondary-text">{{ entry.label }}</p>
              </div>
              <UiBadge :status="entry.status" />
            </li>
          </ul>
          <button type="button" class="font-label text-label-md font-medium text-action hover:underline" @click="navigateTo('/vehicules')">
            Voir tous les présents
          </button>
        </section>
      </aside>
    </div>
  </div>
</template>
