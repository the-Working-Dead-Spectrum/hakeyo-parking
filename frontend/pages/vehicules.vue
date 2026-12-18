<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { navigateTo } from 'nuxt/app';
import {
  formatFCFA,
  normalizePlate,
  useParkingStore
} from '~/composables/useParking';

const store = useParkingStore();

const search = ref('');
const durationFilter = ref('Toutes les durées');
const page = ref(1);
const PAGE_SIZE = 4;

const filtered = computed(() => {
  const query = normalizePlate(search.value);
  return store.vehicles.value.filter(vehicle => {
    if (query && !normalizePlate(vehicle.plate).includes(query)) return false;
    if (durationFilter.value === 'Moins de 24h' && vehicle.periods > 1) return false;
    if (durationFilter.value === 'Plus de 24h' && vehicle.periods <= 1) return false;
    return true;
  });
});

const paged = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)));
const rangeStart = computed(() => (filtered.value.length === 0 ? 0 : (page.value - 1) * PAGE_SIZE + 1));
const rangeEnd = computed(() => Math.min(page.value * PAGE_SIZE, filtered.value.length));

watch([search, durationFilter], () => {
  page.value = 1;
});

function goToExit(plate: string): void {
  void navigateTo({ path: '/sortie', query: { plaque: plate } });
}
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-lg-mobile font-semibold text-on-background md:text-headline-lg">Véhicules présents</h1>
        <p class="hidden text-body-md tabular-nums text-on-background md:block">
          {{ store.vehicles.value.length }} véhicules actuellement stationnés dans le parc
        </p>
      </div>
      <button type="button" class="pk-btn-primary hidden md:inline-flex" @click="navigateTo('/entree')">
        <ParkingIcon name="add" :size="18" />
        <span>+ Nouvelle entrée</span>
      </button>
      <span class="rounded-sm bg-primary-tint px-2 py-0.5 font-label text-caption font-medium tabular-nums text-on-primary-tint md:hidden">
        {{ store.vehicles.value.length }} présents
      </span>
    </div>

    <!-- Recherche mobile -->
    <div class="relative md:hidden">
      <span class="absolute top-3 left-3 text-secondary-text"><ParkingIcon name="search" :size="18" /></span>
      <input
        v-model="search"
        type="search"
        placeholder="Rechercher par immatriculation..."
        aria-label="Rechercher par immatriculation"
        class="pk-input h-11 pl-10"
      >
    </div>

    <!-- Cartes mobiles -->
    <section class="flex flex-col gap-3 md:hidden" aria-label="Liste des véhicules présents">
      <article v-for="vehicle in filtered" :key="vehicle.id" class="pk-card flex flex-col gap-3 p-4">
        <header class="flex items-start justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <h2 class="font-mono text-mono-md tabular-nums text-on-surface">{{ vehicle.plate }}</h2>
              <UiBadge v-if="vehicle.status === 'Provisoire'" status="Provisoire" />
            </div>
          </div>
          <span class="font-amount text-label-lg font-semibold tabular-nums text-on-surface">{{ formatFCFA(vehicle.amount) }}</span>
        </header>
        <div class="flex items-center justify-between text-caption tabular-nums text-secondary-text">
          <span>Entrée : {{ vehicle.entryShort }}</span>
          <span>{{ vehicle.durationLabel }}</span>
        </div>
        <footer class="border-t border-border pt-2">
          <button
            type="button"
            class="pk-btn-primary h-10 w-full"
            :aria-label="`Gérer la sortie de ${vehicle.plate}`"
            @click="goToExit(vehicle.plate)"
          >
            Gérer la sortie
          </button>
        </footer>
      </article>
      <p v-if="filtered.length === 0" class="pk-card p-4 text-center text-body-md text-secondary-text">
        Aucun véhicule ne correspond à la recherche.
      </p>
    </section>

    <!-- Tableau desktop -->
    <section class="pk-card hidden overflow-hidden md:block">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <div class="flex flex-wrap items-center gap-3">
          <div class="relative w-72">
            <span class="absolute top-3 left-3 text-secondary-text"><ParkingIcon name="search" :size="18" /></span>
            <input
              v-model="search"
              type="search"
              placeholder="Rechercher par immatriculation..."
              aria-label="Rechercher par immatriculation"
              class="pk-input-sm pl-9"
            >
          </div>
          <label class="sr-only" for="duration-filter">Filtrer par durée</label>
          <select id="duration-filter" v-model="durationFilter" class="pk-input-sm w-auto">
            <option>Toutes les durées</option>
            <option>Moins de 24h</option>
            <option>Plus de 24h</option>
          </select>
        </div>
        <span class="text-caption text-secondary-text">Tri : Entrée la plus ancienne</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead class="border-b border-border bg-background">
            <tr>
              <th scope="col" class="pk-th">Immatriculation</th>
              <th scope="col" class="pk-th">Heure d'entrée</th>
              <th scope="col" class="pk-th">Durée</th>
              <th scope="col" class="pk-th text-center">Périodes</th>
              <th scope="col" class="pk-th text-right">Montant estimé</th>
              <th scope="col" class="pk-th">Agent</th>
              <th scope="col" class="pk-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="vehicle in paged" :key="vehicle.id" class="hover:bg-background">
              <td class="pk-td">
                <span class="flex items-center gap-2">
                  <span class="font-mono text-mono-md tabular-nums">{{ vehicle.plate }}</span>
                  <UiBadge v-if="vehicle.status === 'Provisoire'" status="Provisoire" />
                </span>
              </td>
              <td class="pk-td tabular-nums text-secondary-text">{{ vehicle.entryLabel }}</td>
              <td class="pk-td tabular-nums">{{ vehicle.durationLabel }}</td>
              <td class="pk-td text-center tabular-nums">{{ vehicle.periods }}</td>
              <td class="pk-td text-right font-semibold tabular-nums">{{ formatFCFA(vehicle.amount) }}</td>
              <td class="pk-td text-secondary-text">{{ vehicle.agent }}</td>
              <td class="pk-td text-right">
                <button
                  type="button"
                  class="rounded-sm bg-action px-3 py-1.5 text-label-md text-on-action hover:bg-action-hover"
                  :aria-label="`Gérer la sortie de ${vehicle.plate}`"
                  @click="goToExit(vehicle.plate)"
                >
                  Gérer la sortie
                </button>
              </td>
            </tr>
            <tr v-if="paged.length === 0">
              <td colspan="7" class="px-4 py-8 text-center text-body-md text-secondary-text">
                Aucun véhicule ne correspond aux filtres.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between border-t border-border px-4 py-3 text-caption tabular-nums text-secondary-text">
        <span>Affichage {{ rangeStart }}–{{ rangeEnd }} sur {{ filtered.length }} véhicules</span>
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
