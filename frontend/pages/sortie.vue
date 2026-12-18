<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { navigateTo, useRoute } from 'nuxt/app';
import {
  PAYMENT_MODES,
  formatFCFA,
  formatAmount,
  normalizePlate,
  useParkingStore,
  type PaymentMode,
  type Vehicle
} from '~/composables/useParking';

const route = useRoute();
const store = useParkingStore();

const search = ref('');
const searchedVehicle = ref<Vehicle | null>(null);
const searched = ref(false);
const searchError = ref('');

const mode = ref<PaymentMode>('Espèces');
const operatorRef = ref('');
const receivedConfirmed = ref(true);
const amountReceived = ref(0);
const confirmError = ref('');

const amount = computed(() => searchedVehicle.value?.amount ?? 0);
const changeDue = computed(() => Math.max(0, Number(amountReceived.value || 0) - amount.value));
const isMobileMoney = computed(() => mode.value !== 'Espèces');

function exitLabel(vehicle: Vehicle): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} à ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function exitShort(vehicle: Vehicle): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function runSearch(): void {
  const vehicle = store.findVehicle(search.value);
  searched.value = true;
  confirmError.value = '';
  if (!vehicle) {
    searchedVehicle.value = null;
    searchError.value = `Aucun véhicule présent avec la plaque ${normalizePlate(search.value)}.`;
    return;
  }
  searchError.value = '';
  searchedVehicle.value = vehicle;
}

function selectMode(next: PaymentMode): void {
  mode.value = next;
  confirmError.value = '';
  operatorRef.value = '';
}

async function confirmPayment(): Promise<void> {
  const vehicle = searchedVehicle.value;
  if (!vehicle) return;
  if (isMobileMoney.value) {
    if (!operatorRef.value.trim()) {
      confirmError.value = 'Référence de transaction requise pour le paiement Mobile Money.';
      return;
    }
    if (!receivedConfirmed.value) {
      confirmError.value = 'Confirmez la réception effective du paiement sur le compte marchand.';
      return;
    }
  } else if (Number(amountReceived.value || 0) < amount.value) {
    confirmError.value = `Montant reçu insuffisant : ${formatFCFA(amount.value)} requis.`;
    return;
  }
  await store.completeExit(vehicle, mode.value, operatorRef.value);
  void navigateTo('/ticket');
}

onMounted(() => {
  const plaque = typeof route.query.plaque === 'string' ? route.query.plaque : null;
  if (plaque) search.value = plaque;
  runSearch();
  if (plaque) {
    amountReceived.value = 5000;
  }
});
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-6">
    <div>
      <h1 class="font-headline text-headline-lg-mobile font-semibold text-on-background md:text-headline-lg">
        Sortie véhicule et facturation
      </h1>
      <p class="hidden text-body-md text-on-background md:block">
        Recherchez le véhicule par immatriculation, vérifiez la durée et encaissez le paiement.
      </p>
    </div>

    <!-- Étape 1 : recherche -->
    <section class="pk-card flex flex-wrap items-end gap-3 p-4">
      <label class="flex min-w-[240px] flex-1 flex-col gap-1.5">
        <span class="pk-label">Rechercher un véhicule présent</span>
        <span class="relative flex items-center">
          <span class="absolute left-3 text-secondary-text"><ParkingIcon name="search" :size="18" /></span>
          <input
            v-model="search"
            type="search"
            class="pk-input pk-input-mono pl-10"
            @keyup.enter="runSearch"
          >
        </span>
      </label>
      <button type="button" class="hidden h-11 items-center rounded-md bg-primary px-5 font-label text-label-lg font-semibold text-on-primary md:inline-flex" @click="runSearch">
        Rechercher
      </button>
      <button type="button" class="pk-btn-primary w-full md:hidden" @click="runSearch">Rechercher</button>
    </section>

    <p v-if="searched && searchError" role="alert" class="rounded-md border border-danger/30 bg-danger-tint p-3 text-label-md text-on-danger-tint">
      {{ searchError }}
    </p>

    <div v-if="searchedVehicle" class="grid grid-cols-1 items-start gap-4 md:gap-6 lg:grid-cols-12">
      <!-- Résumé de session desktop -->
      <section class="pk-panel hidden md:flex lg:col-span-5">
        <header class="flex items-center justify-between border-b border-border pb-3">
          <div>
            <p class="text-caption tabular-nums text-secondary-text">Session active · {{ searchedVehicle.sessionRef }}</p>
            <h2 class="font-mono text-amount-md font-semibold tabular-nums text-on-surface">{{ searchedVehicle.plate }}</h2>
          </div>
          <span class="rounded-sm bg-primary-tint px-2.5 py-1 text-caption font-medium text-on-primary-tint">{{ searchedVehicle.type }}</span>
        </header>

        <dl class="divide-y divide-border text-body-md">
          <div class="flex items-center justify-between py-2.5">
            <dt class="text-secondary-text">Entrée</dt>
            <dd class="font-medium tabular-nums text-on-surface">{{ searchedVehicle.entryLabel.replace(' ', ' à ') }}</dd>
          </div>
          <div class="flex items-center justify-between py-2.5">
            <dt class="text-secondary-text">Sortie</dt>
            <dd class="font-medium tabular-nums text-on-surface">{{ exitLabel(searchedVehicle) }}</dd>
          </div>
          <div class="flex items-center justify-between py-2.5">
            <dt class="text-secondary-text">Durée totale</dt>
            <dd class="font-semibold tabular-nums text-on-surface">{{ searchedVehicle.durationLabel }}</dd>
          </div>
          <div class="flex items-center justify-between py-2.5">
            <dt class="text-secondary-text">Périodes facturées (24h)</dt>
            <dd class="font-medium tabular-nums text-on-surface">{{ searchedVehicle.periods }}</dd>
          </div>
          <div class="flex items-center justify-between py-2.5">
            <dt class="text-secondary-text">Tarif unitaire</dt>
            <dd class="font-medium tabular-nums text-on-surface">{{ formatFCFA(store.tarif.value) }}</dd>
          </div>
        </dl>

        <div class="flex flex-col gap-1 rounded-md border border-primary/20 bg-primary-tint p-4">
          <span class="font-label text-caption font-medium tracking-wide text-on-primary-tint uppercase">Montant à payer</span>
          <span class="font-amount text-amount-lg font-bold tabular-nums text-on-primary-tint">{{ formatFCFA(amount) }}</span>
        </div>
      </section>

      <!-- Résumé de session mobile -->
      <section class="pk-card flex flex-col gap-3 p-4 md:hidden">
        <div class="flex items-center justify-between border-b border-border pb-2.5">
          <div>
            <p class="text-caption tabular-nums text-secondary-text">Session {{ searchedVehicle.sessionRef }}</p>
            <h2 class="font-mono text-section-title font-semibold tabular-nums text-on-surface">{{ searchedVehicle.plate }}</h2>
          </div>
          <span class="rounded-sm bg-primary-tint px-2 py-0.5 text-caption text-on-primary-tint">{{ searchedVehicle.type }}</span>
        </div>
        <dl class="grid grid-cols-2 gap-y-2 text-caption">
          <dt class="text-secondary-text">Entrée</dt>
          <dd class="text-right font-medium tabular-nums text-on-surface">{{ searchedVehicle.entryShort }}</dd>
          <dt class="text-secondary-text">Sortie</dt>
          <dd class="text-right font-medium tabular-nums text-on-surface">{{ exitShort(searchedVehicle) }}</dd>
          <dt class="text-secondary-text">Durée</dt>
          <dd class="text-right font-semibold tabular-nums text-on-surface">
            {{ searchedVehicle.durationLabel }} ({{ searchedVehicle.periods }} × {{ formatAmount(store.tarif.value) }})
          </dd>
        </dl>
        <div class="flex items-center justify-between rounded-md border border-primary/20 bg-primary-tint p-3">
          <span class="font-label text-caption font-medium text-on-primary-tint uppercase">Montant à payer</span>
          <span class="font-amount text-amount-md font-bold tabular-nums text-on-primary-tint">{{ formatFCFA(amount) }}</span>
        </div>
      </section>

      <!-- Paiement -->
      <section class="pk-panel lg:col-span-7">
        <h2 class="font-headline text-section-title font-semibold text-on-surface">Mode de paiement</h2>

        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-2.5" role="radiogroup" aria-label="Sélection du mode de paiement">
          <button
            v-for="paymentMode in PAYMENT_MODES"
            :key="paymentMode"
            type="button"
            role="radio"
            :aria-checked="mode === paymentMode"
            class="h-11 rounded-md px-3 font-label text-label-md font-medium"
            :class="[
              mode === paymentMode
                ? 'border-2 border-action bg-primary-tint text-on-primary-tint'
                : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle',
              paymentMode === 'Moov Money' ? 'col-span-2 sm:col-span-1' : ''
            ]"
            @click="selectMode(paymentMode)"
          >
            {{ paymentMode }}
          </button>
        </div>

        <div v-if="isMobileMoney" class="flex flex-col gap-4 rounded-md border border-border bg-background p-4">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Opérateur</span>
              <input type="text" :value="mode" readonly class="h-11 w-full rounded-md border border-border bg-surface-subtle px-3 text-body-md text-on-surface" >
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Référence de transaction *</span>
              <input v-model="operatorRef" type="text" placeholder="Ex : OM261214..." class="pk-input pk-input-mono" >
            </label>
          </div>
          <label class="flex cursor-pointer items-center gap-2.5">
            <input v-model="receivedConfirmed" type="checkbox" class="h-4 w-4 rounded-sm border-border text-action focus:ring-action" >
            <span class="text-body-md text-on-surface">
              Je confirme la réception effective de <strong>{{ formatFCFA(amount) }}</strong> sur le compte marchand.
            </span>
          </label>
        </div>

        <div v-else class="flex flex-col gap-4 rounded-md border border-border bg-background p-4">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="pk-label">Montant reçu (FCFA)</span>
              <input v-model.number="amountReceived" type="number" min="0" class="pk-input font-mono tabular-nums" >
            </label>
            <div class="flex flex-col gap-1.5">
              <span class="pk-label">Monnaie à rendre</span>
              <div class="flex h-11 items-center rounded-md border border-border bg-surface-subtle px-3 font-mono text-mono-md tabular-nums text-on-surface">
                {{ formatFCFA(changeDue) }}
              </div>
            </div>
          </div>
        </div>

        <p v-if="confirmError" role="alert" class="rounded-md border border-danger/30 bg-danger-tint p-3 text-label-md text-on-danger-tint">
          {{ confirmError }}
        </p>

        <div class="flex flex-col gap-3 border-t border-border pt-3 md:flex-row md:items-center md:justify-between">
          <span class="hidden text-caption text-secondary-text md:block">Un ticket PDF sera généré automatiquement après validation.</span>
          <button type="button" class="pk-btn-primary h-12 w-full md:h-11 md:w-auto md:px-6" @click="confirmPayment">
            Confirmer le paiement et la sortie
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
