<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  PAYMENT_MODES,
  formatFCFA,
  useParkingStore
} from '~/composables/useParking';

definePageMeta({ middleware: 'auth-role' });

const store = useParkingStore();

const dateFilter = ref('');
const modeFilter = ref('Tous modes');
const agentFilter = ref('Tous les agents');

const uniqueAgents = computed(() => {
  const agents = new Set<string>();
  store.transactions.value.forEach(tx => { if (tx.agent) agents.add(tx.agent); });
  return Array.from(agents).sort();
});

const agentShort = computed(() => {
  const map: Record<string, string> = {};
  uniqueAgents.value.forEach(agent => {
    map[agent] = agent.split(' ').map(n => n[0]).join('. ') + '.';
  });
  return map;
});

const today = computed(() => {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}`;
});

function parseDateTimeLabel(label: string): Date {
  const match = label.match(/(\d{2})\/(\d{2}) (\d{2}):(\d{2})/);
  if (!match) return new Date(0);
  const [, day, month, hours, minutes] = match;
  if (!day || !month || !hours || !minutes) return new Date(0);
  const now = new Date();
  return new Date(now.getFullYear(), parseInt(month) - 1, parseInt(day), parseInt(hours), parseInt(minutes));
}

const dailyTransactions = computed(() =>
  store.transactions.value.filter(tx => tx.dateTimeLabel.startsWith(today.value))
);

const dailyRevenue = computed(() =>
  dailyTransactions.value.reduce((sum, tx) => sum + (Number(tx?.amount) || 0), 0)
);

const weeklyTransactions = computed(() => {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return store.transactions.value.filter(tx => {
    const txDate = parseDateTimeLabel(tx.dateTimeLabel);
    return txDate >= weekAgo && txDate <= now;
  });
});

const weeklyRevenue = computed(() =>
  weeklyTransactions.value.reduce((sum, tx) => sum + (Number(tx?.amount) || 0), 0)
);

const monthlyTransactions = computed(() => {
  const now = new Date();
  return store.transactions.value.filter(tx => {
    const txDate = parseDateTimeLabel(tx.dateTimeLabel);
    return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
  });
});

const monthlyRevenue = computed(() =>
  monthlyTransactions.value.reduce((sum, tx) => sum + (Number(tx?.amount) || 0), 0)
);

const modeStats = computed(() => {
  const stats: Record<string, { amount: number; count: number }> = {};
  dailyTransactions.value.forEach(tx => {
    const stat = stats[tx.mode];
    if (stat) {
      stat.amount += Number(tx?.amount) || 0;
      stat.count += 1;
    } else {
      stats[tx.mode] = { amount: Number(tx?.amount) || 0, count: 1 };
    }
  });
  return stats;
});

const modeStatsEntries = computed(() =>
  Object.entries(modeStats.value).map(([mode, stat]) => ({ mode, stat }))
);

const totalDailyRevenue = computed(() => dailyRevenue.value);

const filtered = computed(() =>
  store.transactions.value.filter(tx => {
    if (dateFilter.value) {
      const [, month, day] = dateFilter.value.split('-');
      if (!tx.dateTimeLabel.startsWith(`${day}/${month}`)) return false;
    }
    if (modeFilter.value !== 'Tous modes' && tx.mode !== modeFilter.value) return false;
    if (agentFilter.value !== 'Tous les agents' && tx.agent !== agentFilter.value) return false;
    return true;
  })
);

function exportExcel(): void {
  const header = 'Référence;Date / Heure;Immatriculation;Mode;Réf. Opérateur;Agent;Montant (FCFA)';
  const rows = filtered.value.map(tx =>
    [tx.ref, tx.dateTimeLabel, tx.plate, tx.mode, tx.operatorRef, tx.agent, tx.amount].join(';')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'transactions-hakeyo.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function exportPdf(): void {
  if (import.meta.client) window.print();
}
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-lg-mobile font-semibold text-on-background md:text-headline-lg">
          Rapports financiers et transactions
        </h1>
        <p class="hidden text-body-md text-on-background md:block">Suivi des recettes encaissées en espèces et Mobile Money.</p>
      </div>
      <div class="flex items-center gap-3">
        <button type="button" class="pk-btn-outline-sm h-10" @click="exportPdf">
          <ParkingIcon name="picture_as_pdf" :size="18" />
          <span>Exporter PDF</span>
        </button>
        <button type="button" class="pk-btn-outline-sm h-10" @click="exportExcel">
          <ParkingIcon name="table_view" :size="18" />
          <span>Exporter Excel</span>
        </button>
      </div>
    </div>

    <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Indicateurs financiers">
      <article class="pk-card flex flex-col gap-1 p-4">
        <span class="font-label text-label-md font-medium text-secondary-text">Recettes du jour</span>
        <span class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ formatFCFA(dailyRevenue) }}</span>
        <span class="text-caption tabular-nums text-secondary-text">{{ dailyTransactions.length }} transactions validées</span>
      </article>
      <article class="pk-card flex flex-col gap-1 p-4">
        <span class="font-label text-label-md font-medium text-secondary-text">Recettes de la semaine</span>
        <span class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ formatFCFA(weeklyRevenue) }}</span>
        <span class="text-caption tabular-nums text-secondary-text">{{ weeklyTransactions.length }} transactions</span>
      </article>
      <article class="pk-card flex flex-col gap-1 p-4">
        <span class="font-label text-label-md font-medium text-secondary-text">Recettes du mois</span>
        <span class="font-amount text-amount-md font-bold tabular-nums text-on-surface">{{ formatFCFA(monthlyRevenue) }}</span>
        <span class="text-caption tabular-nums text-secondary-text">{{ monthlyTransactions.length }} transactions ce mois</span>
      </article>
    </section>

    <section v-if="totalDailyRevenue > 0" class="pk-panel">
      <h2 class="font-headline text-section-title font-semibold text-on-surface">
        Répartition par mode d'encaissement (aujourd'hui)
      </h2>
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div v-for="entry of modeStatsEntries" :key="entry.mode" class="flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <span class="font-label text-label-md font-medium text-on-surface">{{ entry.mode }}</span>
            <span class="font-amount text-label-lg font-semibold tabular-nums text-on-surface">
              {{ formatFCFA(entry.stat.amount) }} ({{ ((entry.stat.amount / totalDailyRevenue) * 100).toFixed(1) }} %)
            </span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-sm bg-surface-subtle">
            <div class="h-full bg-primary" :style="{ width: `${(entry.stat.amount / totalDailyRevenue) * 100}%` }" />
          </div>
        </div>
      </div>
    </section>

    <section v-else class="pk-panel">
      <h2 class="font-headline text-section-title font-semibold text-on-surface">
        Répartition par mode d'encaissement (aujourd'hui)
      </h2>
      <div class="flex items-center justify-center p-12 text-center text-secondary-text">
        <span>Aucune transaction enregistrée aujourd'hui</span>
      </div>
    </section>

    <section id="transactions" class="pk-card scroll-mt-20 overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <div class="flex flex-wrap items-center gap-3">
          <input v-model="dateFilter" type="date" aria-label="Date" class="pk-input-sm w-auto" >
          <select v-model="modeFilter" aria-label="Mode de paiement" class="pk-input-sm w-auto">
            <option>Tous modes</option>
            <option v-for="mode in PAYMENT_MODES" :key="mode" :value="mode">{{ mode }}</option>
          </select>
          <select v-model="agentFilter" aria-label="Agent" class="pk-input-sm w-auto">
            <option>Tous les agents</option>
            <option v-for="agent in uniqueAgents" :key="agent" :value="agent">{{ agent }}</option>
          </select>
        </div>
        <span class="text-caption tabular-nums text-secondary-text">{{ filtered.length }} transactions</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead class="border-b border-border bg-background">
            <tr>
              <th scope="col" class="pk-th">Référence</th>
              <th scope="col" class="pk-th">Date / Heure</th>
              <th scope="col" class="pk-th">Immatriculation</th>
              <th scope="col" class="pk-th">Mode</th>
              <th scope="col" class="pk-th">Réf. Opérateur</th>
              <th scope="col" class="pk-th">Agent</th>
              <th scope="col" class="pk-th text-right">Montant</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="tx in filtered" :key="tx.ref" class="hover:bg-background">
              <td class="pk-td font-mono text-mono-sm tabular-nums text-secondary-text">{{ tx.ref }}</td>
              <td class="pk-td tabular-nums text-secondary-text">{{ tx.dateTimeLabel }}</td>
              <td class="pk-td font-mono text-mono-md tabular-nums">{{ tx.plate }}</td>
              <td class="pk-td">{{ tx.mode }}</td>
              <td class="pk-td font-mono text-mono-sm text-secondary-text">{{ tx.operatorRef }}</td>
              <td class="pk-td text-secondary-text">{{ tx.agent }}</td>
              <td class="pk-td text-right font-semibold tabular-nums">{{ formatFCFA(tx.amount) }}</td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="7" class="px-4 py-8 text-center text-body-md text-secondary-text">
                Aucune transaction ne correspond aux filtres.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
