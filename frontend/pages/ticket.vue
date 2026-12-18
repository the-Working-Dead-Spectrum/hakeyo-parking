<script setup lang="ts">
import { computed, ref } from 'vue';
import { navigateTo } from 'nuxt/app';
import { formatFCFA, useParkingStore } from '~/composables/useParking';

definePageMeta({ layout: false });

const store = useParkingStore();
const ticket = computed(() => store.lastTicket.value);
const shareLabel = ref('Partager');

function printTicket(): void {
  if (import.meta.client) window.print();
}

async function shareTicket(): Promise<void> {
  const text = `Ticket ${ticket.value.ticketRef} — ${ticket.value.plate} — ${formatFCFA(ticket.value.total)}`;
  if (import.meta.client && 'share' in navigator) {
    try {
      await navigator.share({ title: 'Ticket de stationnement HAKEYO - Parking', text });
      return;
    } catch {
      // Partage annulé ou indisponible : copie dans le presse-papiers.
    }
  }
  if (import.meta.client && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      shareLabel.value = 'Copié';
      setTimeout(() => {
        shareLabel.value = 'Partager';
      }, 2000);
    } catch {
      shareLabel.value = 'Partager';
    }
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-start gap-4 bg-background p-4 text-on-background">
    <header class="print-hidden flex w-full max-w-sm items-center justify-between">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 text-label-md font-medium text-on-background hover:underline"
        @click="navigateTo('/sortie')"
      >
        <ParkingIcon name="arrow_back" :size="18" />
        <span>Nouvelle sortie</span>
      </button>
      <span class="text-caption">Reçu numérique PDF</span>
    </header>

    <main class="flex w-full max-w-sm flex-col gap-4 rounded-md border border-border bg-surface p-5">
      <header class="flex items-start justify-between border-b border-border pb-4">
        <div class="flex items-center gap-2.5">
          <div class="flex h-8 w-8 items-center justify-center rounded-md bg-primary font-headline text-body-md font-bold text-on-primary">H</div>
          <div>
            <h1 class="font-headline text-label-lg font-semibold text-on-surface">HAKEYO - Parking</h1>
            <p class="text-caption text-secondary-text">Côte d'Ivoire</p>
          </div>
        </div>
        <span class="rounded-sm bg-success-tint px-2 py-1 font-label text-caption font-medium text-on-success-tint">PAIEMENT VALIDÉ</span>
      </header>

      <div class="flex items-center justify-between border-b border-dashed border-border pb-3 text-caption text-secondary-text">
        <div>
          <p>N° Ticket</p>
          <p class="font-mono text-mono-sm tabular-nums text-on-surface">{{ ticket.ticketRef }}</p>
        </div>
        <div class="text-right">
          <p>Réf. Session</p>
          <p class="font-mono text-mono-sm tabular-nums text-on-surface">{{ ticket.sessionRef }}</p>
        </div>
      </div>

      <dl class="flex flex-col gap-2 border-b border-dashed border-border pb-3 text-body-md">
        <div class="flex items-center justify-between">
          <dt class="text-secondary-text">Immatriculation</dt>
          <dd class="font-mono text-mono-md tabular-nums text-on-surface">{{ ticket.plate }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt class="text-secondary-text">Véhicule</dt>
          <dd class="text-on-surface">{{ ticket.vehicleLabel }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt class="text-secondary-text">Entrée</dt>
          <dd class="tabular-nums text-on-surface">{{ ticket.entryLabel }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt class="text-secondary-text">Sortie</dt>
          <dd class="tabular-nums text-on-surface">{{ ticket.exitLabel }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt class="text-secondary-text">Durée totale</dt>
          <dd class="font-medium tabular-nums text-on-surface">{{ ticket.durationLabel }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt class="text-secondary-text">Périodes facturées</dt>
          <dd class="tabular-nums text-on-surface">{{ ticket.periods }} × {{ formatFCFA(ticket.unitAmount) }}</dd>
        </div>
      </dl>

      <div class="flex items-center justify-between rounded-sm bg-background px-3 py-2">
        <span class="font-label text-label-md font-medium text-on-surface">Total payé</span>
        <span class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ formatFCFA(ticket.total) }}</span>
      </div>

      <dl class="flex flex-col gap-1.5 text-caption text-secondary-text">
        <div class="flex items-center justify-between">
          <dt>Mode de paiement</dt>
          <dd class="font-medium text-on-surface">{{ ticket.paymentLabel }}</dd>
        </div>
        <div class="flex items-center justify-between">
          <dt>Agent encaisseur</dt>
          <dd class="font-medium text-on-surface">{{ ticket.agent }}</dd>
        </div>
      </dl>

      <div class="flex flex-col items-center gap-2 border-t border-border pt-3">
        <svg width="96" height="96" viewBox="0 0 24 24" class="text-on-surface" role="img" :aria-label="`QR Code du ticket ${ticket.ticketRef}`">
          <rect width="24" height="24" fill="#FFFFFF" />
          <path
            fill="currentColor"
            d="M2 2h7v7H2V2zm2 2v3h3V4H4zm11-2h7v7h-7V2zm2 2v3h3V4h-3zM2 15h7v7H2v-7zm2 2v3h3v-3H4zm7-13h2v2h-2V4zm0 4h2v2h-2V8zm2 2h2v2h-2v-2zm-4 2h2v2H9v-2zm4 0h2v2h-2v-2zm2 2h2v2h-2v-2zm2-2h2v2h-2v-2zm2 2h2v2h-2v-2zm-6 4h2v2h-2v-2zm2 2h2v2h-2v-2zm2-2h2v2h-2v-2zm2 2h2v2h-2v-2z"
          />
        </svg>
        <p class="font-mono text-mono-sm text-secondary-text">VÉRIF · {{ ticket.ticketRef }}</p>
      </div>
    </main>

    <div class="print-hidden grid w-full max-w-sm grid-cols-3 gap-2">
      <button
        type="button"
        class="flex h-11 items-center justify-center gap-1.5 rounded-md bg-action px-2 font-label text-caption font-semibold text-on-action hover:bg-action-hover"
        @click="printTicket"
      >
        <ParkingIcon name="download" :size="16" />
        <span>Télécharger PDF</span>
      </button>
      <button
        type="button"
        class="flex h-11 items-center justify-center gap-1.5 rounded-md border border-border bg-surface px-2 font-label text-caption font-semibold text-on-surface hover:bg-surface-subtle"
        @click="shareTicket"
      >
        <ParkingIcon name="share" :size="16" />
        <span>{{ shareLabel }}</span>
      </button>
      <button
        type="button"
        class="flex h-11 items-center justify-center gap-1.5 rounded-md border border-border bg-surface px-2 font-label text-caption font-semibold text-on-surface hover:bg-surface-subtle"
        @click="printTicket"
      >
        <ParkingIcon name="print" :size="16" />
        <span>Imprimer</span>
      </button>
    </div>
  </div>
</template>
