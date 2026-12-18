<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { navigateTo } from 'nuxt/app';
import {
  formatFCFA,
  normalizePlate,
  useParkingStore
} from '~/composables/useParking';

definePageMeta({ middleware: 'auth-role' });

const store = useParkingStore();

const quickPlate = ref('');
const quickPhone = ref('');
const quickMessage = ref('');

onMounted(() => {
  store.fetchStats();
});

const longStayCount = computed(() => store.vehicles.value.filter(v => v.periods > 1).length);
const lastEntryTime = computed(() => {
  const last = store.recentOperations.value.find(op => op.operation === 'Entrée véhicule');
  return last?.time ?? '--:--';
});

const todayTransactions = computed(() => {
  const txs = store.transactions.value || [];
  const today = new Date();
  const todayStr = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}`;
  return txs.filter(t => t.dateTimeLabel?.startsWith(todayStr));
});

const dailyRevenue = computed(() => {
  const total = todayTransactions.value.reduce((sum, t) => sum + (Number(t?.amount) || 0), 0);
  return Number.isFinite(total) ? total : 0;
});

async function submitQuickEntry(): Promise<void> {
  const plate = normalizePlate(quickPlate.value);
  if (!plate) {
    quickMessage.value = '';
    return;
  }
  if (!quickPhone.value.trim()) {
    quickMessage.value = 'Téléphone du chauffeur requis.';
    return;
  }
  if (store.findVehicle(plate)) {
    quickMessage.value = 'Ce véhicule est déjà présent dans le parc.';
    return;
  }
  const vehicle = await store.addEntry({
    plate,
    driverPhone: quickPhone.value.trim()
  });
  quickMessage.value = `Entrée enregistrée : ${vehicle.plate} (${vehicle.sessionRef})`;
  quickPlate.value = '';
  quickPhone.value = '';
}

function synchronize(): void {
  store.synchronize();
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Titre + action principale (desktop) -->
    <div class="hidden flex-wrap items-center justify-between gap-4 md:flex">
      <div>
        <h1 class="font-headline text-headline-lg font-semibold text-on-background">Tableau de bord</h1>
        <p class="text-body-md text-on-background">
          Suivi opérationnel en temps réel — Tarif unique {{ formatFCFA(store.tarif.value) }} / 24h entamée
        </p>
      </div>
      <div class="flex items-center gap-3">
        <button type="button" class="pk-btn-outline" @click="navigateTo('/sortie')">
          <ParkingIcon name="logout" :size="18" />
          <span>Sortie véhicule</span>
        </button>
        <button type="button" class="pk-btn-primary" @click="navigateTo('/entree')">
          <ParkingIcon name="add" :size="18" />
          <span>+ Nouvelle entrée</span>
        </button>
      </div>
    </div>

    <!-- Indicateurs clés -->
    <section class="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4" aria-label="Indicateurs du jour">
      <article class="pk-card flex flex-col gap-2 p-4">
        <header class="flex items-center justify-between">
          <h2 class="font-label text-label-md font-medium text-secondary-text">Véhicules présents</h2>
          <span class="text-secondary-text"><ParkingIcon name="directions_car" :size="18" /></span>
        </header>
        <p class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ store.vehicles.value.length }}</p>
        <p class="text-caption tabular-nums text-secondary-text">Dont {{ longStayCount }} séjours &gt; 24h</p>
      </article>

      <article class="hidden pk-card flex-col gap-2 p-4 md:flex">
        <header class="flex items-center justify-between">
          <h2 class="font-label text-label-md font-medium text-secondary-text">Entrées du jour</h2>
          <span class="text-secondary-text"><ParkingIcon name="login" :size="18" /></span>
        </header>
        <p class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ store.stats.value.enteredToday }}</p>
        <p class="text-caption tabular-nums text-secondary-text">Dernière entrée à {{ lastEntryTime }}</p>
      </article>

      <article class="hidden pk-card flex-col gap-2 p-4 md:flex">
        <header class="flex items-center justify-between">
          <h2 class="font-label text-label-md font-medium text-secondary-text">Sorties du jour</h2>
          <span class="text-secondary-text"><ParkingIcon name="logout" :size="18" /></span>
        </header>
        <p class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ store.stats.value.exitedToday }}</p>
        <p class="text-caption tabular-nums text-secondary-text">{{ store.stats.value.exitedToday }} tickets validés</p>
      </article>

      <article class="pk-card flex flex-col gap-2 p-4">
        <header class="flex items-center justify-between">
          <h2 class="font-label text-label-md font-medium text-secondary-text">Recettes du jour</h2>
          <span class="text-secondary-text"><ParkingIcon name="payments" :size="18" /></span>
        </header>
        <p class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ formatFCFA(dailyRevenue) }}</p>
        <p class="hidden text-caption text-secondary-text md:block">{{ todayTransactions.length }} transactions aujourd'hui</p>
      </article>
    </section>

    <!-- Actions rapides (mobile) -->
    <section class="flex flex-col gap-2 md:hidden" aria-label="Actions rapides">
      <h2 class="font-headline text-section-title font-semibold text-on-background">Opérations</h2>
      <div class="grid grid-cols-2 gap-3">
        <button
          type="button"
          class="flex min-h-[96px] flex-col justify-between gap-2 rounded-md bg-action p-4 text-left text-on-action"
          @click="navigateTo('/entree')"
        >
          <ParkingIcon name="add_circle" :size="22" />
          <span>
            <span class="block font-label text-label-lg font-semibold">Nouvelle entrée</span>
            <span class="block text-caption text-primary-tint">Enregistrer</span>
          </span>
        </button>
        <button
          type="button"
          class="pk-card flex min-h-[96px] flex-col justify-between gap-2 p-4 text-left"
          @click="navigateTo('/sortie')"
        >
          <span class="text-primary"><ParkingIcon name="logout" :size="22" /></span>
          <span>
            <span class="block font-label text-label-lg font-semibold text-on-surface">Sortie véhicule</span>
            <span class="block text-caption text-secondary-text">Facturer</span>
          </span>
        </button>
        <button
          type="button"
          class="pk-card flex min-h-[96px] flex-col justify-between gap-2 p-4 text-left"
          @click="navigateTo('/vehicules')"
        >
          <span class="text-primary"><ParkingIcon name="directions_car" :size="22" /></span>
          <span>
            <span class="block font-label text-label-lg font-semibold text-on-surface">Véhicules présents</span>
            <span class="block text-caption tabular-nums text-secondary-text">{{ store.vehicles.value.length }} en cours</span>
          </span>
        </button>
        <button
          type="button"
          class="pk-card flex min-h-[96px] flex-col justify-between gap-2 p-4 text-left"
          @click="navigateTo('/historique')"
        >
          <span class="text-primary"><ParkingIcon name="history" :size="22" /></span>
          <span>
            <span class="block font-label text-label-lg font-semibold text-on-surface">Historique</span>
            <span class="block text-caption text-secondary-text">Sessions</span>
          </span>
        </button>
      </div>
    </section>

    <!-- État file hors ligne (mobile) -->
    <div
      v-if="store.pendingCount.value > 0"
      class="flex items-center justify-between gap-2 rounded-md border border-warning/30 bg-warning-tint px-3.5 py-2.5 md:hidden"
    >
      <span class="flex items-center gap-2 text-caption text-on-warning-tint">
        <ParkingIcon name="cloud_sync" :size="16" />
        <span class="tabular-nums">{{ store.pendingCount.value }} opération{{ store.pendingCount.value > 1 ? 's provisoires' : ' provisoire' }} en attente</span>
      </span>
      <button type="button" class="font-label text-caption font-medium text-on-warning-tint underline" @click="synchronize">Détails</button>
    </div>

    <!-- Grille principale desktop : enregistrement rapide + alertes -->
    <div class="hidden grid-cols-1 items-start gap-6 md:grid lg:grid-cols-12">
      <section class="pk-panel lg:col-span-5">
        <header class="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 class="font-headline text-section-title font-semibold text-on-surface">Enregistrement rapide</h2>
            <p class="text-caption text-secondary-text">Saisie directe sans quitter le tableau de bord</p>
          </div>
          <span class="text-caption tabular-nums text-secondary-text">{{ formatFCFA(store.tarif.value) }} / 24h</span>
        </header>

        <form class="flex flex-col gap-4" @submit.prevent="submitQuickEntry">
          <div class="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Immatriculation *</span>
              <input
                v-model="quickPlate"
                type="text"
                required
                placeholder="Ex : AB 4521 CI"
                class="pk-input pk-input-mono"
                @input="quickMessage = ''"
              >
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Téléphone du chauffeur *</span>
              <input
                v-model="quickPhone"
                type="tel"
                placeholder="Ex : +225 07 00 00 00"
                class="pk-input pk-input-mono"
                @input="quickMessage = ''"
              >
            </label>
          </div>

          <p v-if="quickMessage" role="status" class="rounded-md border border-success/30 bg-success-tint p-3 text-label-md text-on-success-tint">
            {{ quickMessage }}
          </p>

          <button type="submit" class="pk-btn-primary w-full">
            <span>Enregistrer l'entrée</span>
          </button>
        </form>
      </section>

      <section class="pk-card overflow-hidden lg:col-span-7">
        <header class="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 class="font-headline text-section-title font-semibold text-on-surface">Opérations récentes</h2>
          <button type="button" class="font-label text-label-md font-medium text-action hover:underline" @click="navigateTo('/historique')">
            Consulter l'historique
          </button>
        </header>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left">
            <thead class="border-b border-border bg-background">
              <tr>
                <th scope="col" class="pk-th">Référence</th>
                <th scope="col" class="pk-th">Immatriculation</th>
                <th scope="col" class="pk-th">Opération</th>
                <th scope="col" class="pk-th">Heure</th>
                <th scope="col" class="pk-th">Paiement</th>
                <th scope="col" class="pk-th">Statut</th>
                <th scope="col" class="pk-th text-right">Montant</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="op in store.recentOperations.value.slice(0, 5)" :key="op.ref" class="hover:bg-background">
                <td class="pk-td font-mono text-mono-sm tabular-nums text-secondary-text">{{ op.ref }}</td>
                <td class="pk-td font-mono text-mono-md tabular-nums">{{ op.plate }}</td>
                <td class="pk-td">{{ op.operation }}</td>
                <td class="pk-td tabular-nums text-secondary-text">{{ op.time }}</td>
                <td class="pk-td">{{ op.payment }}</td>
                <td class="pk-td"><UiBadge :status="op.status" /></td>
                <td class="pk-td text-right font-semibold tabular-nums" :class="{ 'font-normal text-secondary-text': !op.amount }">
                  {{ op.amount ? formatFCFA(op.amount) : '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- Opérations récentes : liste mobile -->
    <section class="flex flex-col gap-2 md:hidden" aria-label="Opérations récentes">
      <h2 class="font-headline text-section-title font-semibold text-on-background">Opérations récentes</h2>
      <div class="pk-card divide-y divide-border">
        <div v-for="op in store.recentOperations.value.slice(0, 3)" :key="op.ref" class="flex items-center justify-between gap-2 p-3.5">
          <div>
            <p class="font-mono text-mono-md tabular-nums text-on-surface">{{ op.plate }}</p>
            <p class="text-caption text-secondary-text">{{ op.operationShort }}</p>
          </div>
          <div class="flex flex-col items-end gap-1 text-right">
            <p v-if="op.amount" class="font-label text-label-lg font-semibold tabular-nums text-on-surface">{{ formatFCFA(op.amount) }}</p>
            <UiBadge :status="op.status" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
