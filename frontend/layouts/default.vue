<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useParkingStore } from '~/composables/useParking';
import { useAuth } from '~/composables/useAuth';

const route = useRoute();
const store = useParkingStore();
const { user, logout } = useAuth();
const menuOpen = ref(false);

const isAgent = computed(() => user.value?.role === 'agent');

const allNavItems = [
  { to: '/dashboard', label: 'Tableau de bord', icon: 'dashboard' },
  { to: '/entree', label: 'Nouvelle entrée', icon: 'add_circle' },
  { to: '/vehicules', label: 'Véhicules présents', icon: 'directions_car', badge: 'presentCount' },
  { to: '/historique', label: 'Historique', icon: 'history' },
  { to: '/rapports', label: 'Transactions', icon: 'receipt_long', section: 'transactions' },
  { to: '/rapports', label: 'Rapports', icon: 'assessment' },
  { to: '/parametres', label: 'Paramètres', icon: 'settings' }
] as const;

const navItems = computed(() => {
  if (isAgent.value) {
    return allNavItems.filter(item => item.label === 'Nouvelle entrée' || item.label === 'Véhicules présents');
  }
  return allNavItems;
});

const mobileNav = computed(() => {
  if (isAgent.value) {
    return [
      { to: '/entree', label: 'Entrée', icon: 'add_circle' },
      { to: '/vehicules', label: 'Présents', icon: 'directions_car' }
    ];
  }
  return [
    { to: '/dashboard', label: 'Accueil', icon: 'home' },
    { to: '/entree', label: 'Entrée', icon: 'add_circle' },
    { to: '/vehicules', label: 'Présents', icon: 'directions_car' }
  ];
});

const presentCount = computed(() => store.vehicles.value.length);

type NavItem = (typeof allNavItems)[number];

function isActive(item: NavItem): boolean {
  if (item.label === 'Transactions') return route.path === '/rapports' && route.hash === '#transactions';
  if (item.label === 'Rapports') return route.path === '/rapports' && route.hash !== '#transactions';
  if (item.label === 'Paramètres') return route.path === '/parametres' && route.hash !== '#utilisateurs';
  return route.path === item.to;
}

function linkFor(item: NavItem): string {
  return 'section' in item ? `${item.to}#${(item as { section: string }).section}` : item.to;
}

function isMobileActive(to: string): boolean {
  return route.path === to;
}

function toggleOnline(): void {
  store.online.value = !store.online.value;
}

function onOnlineChange(): void {
  store.online.value = navigator.onLine;
}

onMounted(() => {
  if (import.meta.client) {
    store.online.value = navigator.onLine;
    window.addEventListener('online', onOnlineChange);
    window.addEventListener('offline', onOnlineChange);
    // Load initial data from API
    store.fetchParkedVehicles();
    store.fetchHistory();
    store.fetchTransactions();
    store.fetchSettings();
    store.fetchStats();
  }
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('online', onOnlineChange);
    window.removeEventListener('offline', onOnlineChange);
  }
});
</script>

<template>
  <div class="flex min-h-screen flex-col bg-background md:flex-row">
    <!-- Barre latérale desktop (240px) -->
    <aside class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between bg-sidebar text-on-sidebar md:flex">
      <div>
        <div class="flex items-center gap-3 border-b border-sidebar-hover px-5 py-4">
          <div class="flex h-8 w-8 items-center justify-center rounded-md bg-action font-headline text-body-lg font-bold text-on-action">H</div>
          <div>
            <p class="font-headline text-section-title leading-tight font-semibold text-on-sidebar">HAKEYO - Parking</p>
            <p class="text-caption text-primary-tint">HAKEYO</p>
          </div>
        </div>

        <nav class="flex flex-col gap-1 px-3 py-4" aria-label="Navigation principale">
          <NuxtLink
            v-for="item in navItems"
            :key="item.label"
            :to="linkFor(item)"
            class="flex items-center gap-3 rounded-md px-3 py-2.5 font-label text-label-md font-medium transition-colors duration-[120ms] ease-out"
            :class="
              isActive(item)
                ? 'bg-action text-on-action'
                : 'text-primary-tint hover:bg-sidebar-hover hover:text-on-sidebar'
            "
            :aria-current="isActive(item) ? 'page' : undefined"
          >
            <span class="flex items-center justify-between" :class="'badge' in item ? 'w-full' : ''">
              <span class="flex items-center gap-3">
                <ParkingIcon :name="item.icon" :size="18" />
                <span>{{ item.label }}</span>
              </span>
              <span
                v-if="'badge' in item"
                class="rounded-sm bg-sidebar-hover px-1.5 py-0.5 font-caption text-caption tabular-nums text-on-sidebar"
              >
                {{ presentCount }}
              </span>
            </span>
          </NuxtLink>
        </nav>
      </div>

      <div class="flex flex-col gap-2 border-t border-sidebar-hover p-4">
        <div class="flex items-center justify-between text-caption text-primary-tint">
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-sm focus:ring-2 focus:ring-action focus:outline-none"
            :title="store.online.value ? 'Passer en mode hors connexion (simulation)' : 'Repassez en ligne (simulation)'"
            @click="toggleOnline"
          >
            <span class="h-2 w-2 rounded-full" :class="store.online.value ? 'bg-success' : 'bg-warning'" aria-hidden="true" />
            <span>{{ store.online.value ? 'En ligne' : 'Hors connexion' }}</span>
          </button>
          <span class="tabular-nums">{{ store.online.value ? new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : `${store.pendingCount.value} en attente` }}</span>
        </div>
        <div class="flex items-center justify-between border-t border-sidebar-hover pt-2">
          <div>
            <p class="font-label text-label-md font-medium text-on-sidebar">{{ user?.name || 'Utilisateur' }}</p>
            <p class="text-caption text-primary-tint">{{ user?.role || '' }} · Guichet A</p>
          </div>
          <button
            type="button"
            title="Se déconnecter"
            aria-label="Se déconnecter"
            class="flex h-8 w-8 items-center justify-center rounded-sm text-primary-tint hover:bg-sidebar-hover hover:text-on-sidebar"
            @click="logout"
          >
            <ParkingIcon name="logout" :size="18" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Zone principale -->
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- En-tête mobile -->
      <header class="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-primary px-4 text-on-primary md:hidden">
        <div class="flex items-center gap-2.5">
          <div class="flex h-7 w-7 items-center justify-center rounded-sm bg-action font-headline text-body-md font-bold text-on-action">H</div>
          <div>
            <p class="font-headline text-label-lg leading-none font-semibold">HAKEYO - Parking</p>
            <p class="text-caption leading-tight text-primary-tint">Bonjour, {{ user?.name || 'Utilisateur' }}</p>
          </div>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 focus:ring-2 focus:ring-on-primary focus:outline-none"
          :class="store.online.value ? 'bg-success-tint text-on-success-tint' : 'bg-warning-tint text-on-warning-tint'"
          role="status"
          :aria-label="store.online.value ? 'En ligne. Passer hors connexion.' : 'Hors connexion. Repasser en ligne.'"
          @click="toggleOnline"
        >
          <span class="h-1.5 w-1.5 rounded-full" :class="store.online.value ? 'bg-success' : 'bg-warning'" aria-hidden="true" />
          <span class="font-caption text-caption font-medium">{{ store.online.value ? 'En ligne' : 'Hors connexion' }}</span>
        </button>
      </header>

      <!-- En-tête desktop compact -->
      <header class="sticky top-0 z-20 hidden h-14 items-center justify-between gap-4 border-b border-border bg-surface px-6 md:flex">
        <div class="flex items-center gap-4">
          <span class="font-label text-label-md font-medium text-on-surface">{{ store.siteName.value }}</span>
          <span class="text-border" aria-hidden="true">|</span>
          <span class="text-label-md tabular-nums text-on-surface">{{ new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}</span>
        </div>
        <div class="flex items-center gap-3">
          <NuxtLink
            v-if="store.pendingCount.value > 0"
            to="/dashboard#synchronisation"
            class="inline-flex items-center gap-1.5 rounded-sm bg-warning-tint px-2.5 py-1 text-on-warning-tint hover:underline"
            role="status"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />
            <span class="font-caption text-caption font-medium tabular-nums">
              {{ store.pendingCount.value }} opération{{ store.pendingCount.value > 1 ? 's' : '' }} en attente
            </span>
          </NuxtLink>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 focus:ring-2 focus:ring-primary focus:outline-none"
            :class="store.online.value ? 'bg-success-tint text-on-success-tint' : 'bg-warning-tint text-on-warning-tint'"
            role="status"
            :title="store.online.value ? 'Passer en mode hors connexion (simulation)' : 'Repassez en ligne (simulation)'"
            @click="toggleOnline"
          >
            <span class="h-1.5 w-1.5 rounded-full" :class="store.online.value ? 'bg-success' : 'bg-warning'" aria-hidden="true" />
            <span class="font-caption text-caption font-medium">{{ store.online.value ? 'En ligne' : 'Hors connexion' }}</span>
          </button>
        </div>
      </header>

      <main class="flex w-full flex-1 flex-col gap-4 p-4 pb-24 md:gap-6 md:p-6 md:pb-6">
        <slot />
      </main>
    </div>

    <!-- Navigation inférieure mobile (5 entrées) -->
    <nav class="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-5 border-t border-border bg-surface md:hidden" aria-label="Navigation mobile">
      <NuxtLink
        v-for="item in mobileNav"
        :key="item.label"
        :to="item.to"
        class="flex flex-col items-center justify-center gap-0.5"
        :class="isMobileActive(item.to) ? 'font-semibold text-action' : 'text-secondary-text'"
        :aria-current="isMobileActive(item.to) ? 'page' : undefined"
      >
        <ParkingIcon :name="item.icon" :size="20" />
        <span class="text-caption">{{ item.label }}</span>
      </NuxtLink>
      <button
        type="button"
        class="flex flex-col items-center justify-center gap-0.5 text-secondary-text"
        aria-haspopup="dialog"
        :aria-expanded="menuOpen"
        @click="menuOpen = true"
      >
        <ParkingIcon name="menu" :size="20" />
        <span class="text-caption">Menu</span>
      </button>
    </nav>

    <!-- Menu mobile complet -->
    <div v-if="menuOpen" class="fixed inset-0 z-30 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button type="button" class="absolute inset-0 bg-on-background/40" aria-label="Fermer le menu" @click="menuOpen = false" />
      <div class="absolute inset-x-0 bottom-0 rounded-t-lg border-t border-border bg-surface p-4 pb-6">
        <div class="mb-3 flex items-center justify-between">
          <p class="font-headline text-section-title font-semibold text-on-surface">Menu</p>
          <button type="button" class="pk-btn-icon" aria-label="Fermer" @click="menuOpen = false">
            <ParkingIcon name="close" :size="18" />
          </button>
        </div>
        <nav class="flex flex-col divide-y divide-border" aria-label="Menu complet">
          <NuxtLink
            v-for="item in navItems"
            :key="item.label"
            :to="linkFor(item)"
            class="flex items-center gap-3 py-3 font-label text-label-md font-medium text-on-surface"
            @click="menuOpen = false"
          >
            <span class="text-primary"><ParkingIcon :name="item.icon" :size="20" /></span>
            <span>{{ item.label }}</span>
          </NuxtLink>
          <button
            type="button"
            class="flex items-center gap-3 py-3 font-label text-label-md font-medium text-on-surface"
            @click="() => { logout(); menuOpen = false; }"
          >
            <span class="text-primary"><ParkingIcon name="logout" :size="20" /></span>
            <span>Se déconnecter</span>
          </button>
        </nav>
        <p class="mt-3 text-caption text-secondary-text">HAKEYO - Parking</p>
      </div>
    </div>
  </div>
</template>
