<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { navigateTo } from 'nuxt/app';
import {
  PAYMENT_MODES,
  formatFCFA,
  normalizePlate,
  useParkingStore,
  type HistorySession
} from '~/composables/useParking';

definePageMeta({ middleware: 'auth-role' });

const store = useParkingStore();

const search = ref('');
const dateFilter = ref('');
const paymentFilter = ref('Tous paiements');
const agentFilter = ref('Tous les agents');
const statusFilter = ref('Tous statuts');
const page = ref(1);
const PAGE_SIZE = 20;
const totalHistory = ref(0);

const agentShort = computed(() => {
  const map: Record<string, string> = {};
  store.history.value.forEach(s => {
    if (s.agent && !map[s.agent]) {
      map[s.agent] = s.agent.split(' ').map(n => n[0]).join('. ') + '.';
    }
  });
  return map;
});

const uniqueAgents = computed(() => {
  const agents = new Set<string>();
  store.history.value.forEach(s => { if (s.agent) agents.add(s.agent); });
  return Array.from(agents).sort();
});

const filtered = computed(() =>
  store.history.value.filter(session => {
    const query = normalizePlate(search.value);
    if (query && !normalizePlate(session.plate).includes(query) && !session.ref.toUpperCase().includes(query)) return false;
    if (dateFilter.value) {
      const [year, month, day] = dateFilter.value.split('-');
      if (!session.entryLabel.startsWith(`${day}/${month}`) && `${year}` !== '2026') return false;
    }
    if (paymentFilter.value !== 'Tous paiements' && session.payment !== paymentFilter.value) return false;
    if (agentFilter.value !== 'Tous les agents' && session.agent !== agentFilter.value) return false;
    if (statusFilter.value !== 'Tous statuts' && session.status !== statusFilter.value) return false;
    return true;
  })
);
const paged = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)));
const rangeStart = computed(() => (filtered.value.length === 0 ? 0 : (page.value - 1) * PAGE_SIZE + 1));
const rangeEnd = computed(() => Math.min(page.value * PAGE_SIZE, filtered.value.length));

watch([search, dateFilter, paymentFilter, agentFilter, statusFilter], () => {
  page.value = 1;
});

function openTicket(session: HistorySession): void {
  store.lastTicket.value = {
    ticketRef: session.ticketRef,
    sessionRef: session.ref,
    plate: session.plate,
    vehicleLabel: '—',
    entryLabel: session.entryLabel,
    exitLabel: session.exitLabel,
    durationLabel: session.durationLabel,
    periods: Math.max(1, Math.ceil(session.amount / store.tarif.value)),
    unitAmount: store.tarif.value,
    total: session.amount,
    paymentLabel: session.payment,
    agent: session.agent
  };
  void navigateTo('/ticket');
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div>
      <h1 class="font-headline text-headline-lg-mobile font-semibold text-on-background md:text-headline-lg">Historique des sessions</h1>
      <p class="hidden text-body-md text-on-background md:block">Archive complète des entrées, sorties et tickets émis.</p>
    </div>

    <section class="pk-card overflow-hidden">
      <div class="grid grid-cols-1 gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div class="relative">
          <span class="absolute top-3 left-3 text-secondary-text"><ParkingIcon name="search" :size="18" /></span>
          <input
            v-model="search"
            type="search"
            placeholder="Plaque ou référence..."
            aria-label="Rechercher par plaque ou référence"
            class="pk-input-sm pl-9"
          >
        </div>
        <input v-model="dateFilter" type="date" aria-label="Date de début" class="pk-input-sm" >
        <select v-model="paymentFilter" aria-label="Mode de paiement" class="pk-input-sm">
          <option>Tous paiements</option>
          <option v-for="mode in PAYMENT_MODES" :key="mode" :value="mode">{{ mode }}</option>
        </select>
        <select v-model="agentFilter" aria-label="Agent" class="pk-input-sm">
          <option>Tous les agents</option>
          <option v-for="agent in uniqueAgents" :key="agent" :value="agent">{{ agent }}</option>
        </select>
        <select v-model="statusFilter" aria-label="Statut" class="pk-input-sm">
          <option>Tous statuts</option>
          <option>Confirmé</option>
          <option>Provisoire</option>
          <option>Conflit</option>
        </select>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead class="border-b border-border bg-background">
            <tr>
              <th scope="col" class="pk-th">Référence</th>
              <th scope="col" class="pk-th">Immatriculation</th>
              <th scope="col" class="pk-th">Entrée</th>
              <th scope="col" class="pk-th">Sortie</th>
              <th scope="col" class="pk-th">Durée</th>
              <th scope="col" class="pk-th text-right">Montant</th>
              <th scope="col" class="pk-th">Paiement</th>
              <th scope="col" class="pk-th">Agent</th>
              <th scope="col" class="pk-th text-right">Ticket</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="session in paged" :key="session.ref" class="hover:bg-background">
              <td class="pk-td font-mono text-mono-sm tabular-nums text-secondary-text">{{ session.ref }}</td>
              <td class="pk-td font-mono text-mono-md tabular-nums">{{ session.plate }}</td>
              <td class="pk-td tabular-nums text-secondary-text">{{ session.entryLabel }}</td>
              <td class="pk-td tabular-nums text-secondary-text">{{ session.exitLabel }}</td>
              <td class="pk-td tabular-nums">{{ session.durationLabel }}</td>
              <td class="pk-td text-right font-semibold tabular-nums">{{ formatFCFA(session.amount) }}</td>
              <td class="pk-td">{{ session.payment }}</td>
              <td class="pk-td text-secondary-text">{{ session.agent }}</td>
              <td class="pk-td text-right">
                <button
                  type="button"
                  class="pk-btn-icon"
                  :aria-label="`Voir le ticket ${session.ref}`"
                  :title="`Voir le ticket ${session.ref}`"
                  @click="openTicket(session)"
                >
                  <ParkingIcon name="receipt_long" :size="18" />
                </button>
              </td>
            </tr>
            <tr v-if="paged.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-body-md text-secondary-text">
                Aucune session ne correspond aux filtres.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between border-t border-border px-4 py-3 text-caption tabular-nums text-secondary-text">
        <span>Affichage {{ rangeStart }}–{{ rangeEnd }} sur {{ filtered.length }} sessions archivées</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-sm border border-border bg-surface px-3 py-1.5 text-caption text-secondary-text disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="page <= 1"
            @click="page -= 1"
          >
            Précédent
          </button>
          <button
            type="button"
            class="rounded-sm border border-border bg-surface px-3 py-1.5 text-caption text-on-surface hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="page >= pageCount"
            @click="page += 1"
          >
            Suivant
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
