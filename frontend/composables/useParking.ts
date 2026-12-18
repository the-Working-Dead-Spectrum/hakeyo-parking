// Types locaux (miroir des modèles Prisma côté backend)
type PrismaVehicleStatus = 'PARKED' | 'EXITED';
type PrismaPaymentMethod = 'CASH' | 'MOBILE_MONEY' | 'CARD' | 'OTHER';
type PrismaTicketStatus = 'PENDING' | 'PAID' | 'CANCELLED';
type PrismaUserRole = 'ADMIN' | 'SUPERVISOR' | 'AGENT';

interface PrismaVehicle {
  id: string;
  plate: string;
  type: string;
  status: PrismaVehicleStatus;
  entryTime: Date | string;
  exitTime: Date | string | null;
  durationHours: number | null;
  amount: number | null;
  driverPhone: string | null;
  agentName?: string | null;
  ticketId?: string | null;
}

interface PrismaTicket {
  id: string;
  number: string;
  vehicleId: string;
  vehiclePlate: string;
  vehicleType: string;
  entryTime: Date | string;
  exitTime: Date | string;
  durationHours: number;
  amount: number;
  status: PrismaTicketStatus;
  isParked?: boolean;
  payments?: PrismaPayment[];
  paymentMethod?: PrismaPaymentMethod | null;
  agentName?: string | null;
}

interface PrismaPayment {
  id: string;
  number: string;
  ticketId: string;
  method: PrismaPaymentMethod;
  amount: number;
  status: string;
  reference: string | null;
  paidAt: Date | string;
  createdAt: Date | string;
  ticket?: { vehiclePlate?: string } | null;
}

interface PrismaUser {
  id: string;
  email: string;
  name: string;
  role: PrismaUserRole;
  isActive: boolean;
}

interface PrismaSetting {
  id: string;
  ratePer24h: number;
  currency: string;
  timezone: string;
  parkingName: string;
  smsEnabled: boolean;
  smsProvider: string;
}
import { useApi, ApiRequestError } from './useApi';

export type PaymentMode = 'Espèces' | 'Orange Money' | 'Wave' | 'MTN Money' | 'Moov Money';
export type SessionStatus = 'Confirmé' | 'Provisoire' | 'Conflit';

const paymentModeFromPrisma: Record<string, PaymentMode> = {
  CASH: 'Espèces',
  MOBILE_MONEY: 'Orange Money',
  CARD: 'Espèces',
  OTHER: 'Espèces'
};

const paymentModeToPrisma: Record<PaymentMode, string> = {
  'Espèces': 'CASH',
  'Orange Money': 'MOBILE_MONEY',
  'Wave': 'MOBILE_MONEY',
  'MTN Money': 'MOBILE_MONEY',
  'Moov Money': 'MOBILE_MONEY'
};

const statusFromPrisma: Record<PrismaVehicleStatus | string, SessionStatus> = {
  PARKED: 'Provisoire',
  EXITED: 'Confirmé',
  PENDING: 'Provisoire',
  PAID: 'Confirmé',
  CANCELLED: 'Conflit'
};

type VehicleWithAgent = PrismaVehicle & { agentName?: string | null };
type TicketHistory = PrismaTicket & {
  isParked?: boolean;
  payments?: PrismaPayment[];
  paymentMethod?: string | null;
  agentName?: string | null;
};
type PaymentWithAgent = PrismaPayment & {
  agentName?: string | null;
  ticket?: { vehiclePlate?: string } | null;
};

// Types re-exported for compatibility
export interface Vehicle {
  id: string;
  plate: string;
  type: string;
  brand: string;
  model: string;
  entryLabel: string;
  entryShort: string;
  durationLabel: string;
  periods: number;
  amount: number;
  agent: string;
  status: SessionStatus;
  sessionRef: string;
  driverPhone: string;
}

export interface HistorySession {
  ref: string;
  plate: string;
  entryLabel: string;
  exitLabel: string;
  durationLabel: string;
  amount: number;
  payment: PaymentMode | '—';
  agent: string;
  status: SessionStatus;
  ticketRef: string;
}

export interface Transaction {
  ref: string;
  dateTimeLabel: string;
  plate: string;
  mode: PaymentMode;
  operatorRef: string;
  agent: string;
  amount: number;
}

export interface ParkingUser {
  name: string;
  login: string;
  role: string;
  active: boolean;
}

export interface AuditEntry {
  title: string;
  by: string;
  when: string;
}

export interface RecentOperation {
  ref: string;
  plate: string;
  operation: string;
  operationShort: string;
  time: string;
  payment: string;
  status: SessionStatus;
  amount: number | null;
}

export interface TicketData {
  ticketRef: string;
  sessionRef: string;
  plate: string;
  vehicleLabel: string;
  entryLabel: string;
  exitLabel: string;
  durationLabel: string;
  periods: number;
  unitAmount: number;
  total: number;
  paymentLabel: string;
  agent: string;
}

export const PAYMENT_MODES: PaymentMode[] = ['Espèces', 'Orange Money', 'Wave', 'MTN Money', 'Moov Money'];
export const MOBILE_MONEY_MODES: PaymentMode[] = ['Orange Money', 'Wave', 'MTN Money', 'Moov Money'];

export function formatAmount(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatFCFA(value: number): string {
  return `${formatAmount(value)} FCFA`;
}

export function normalizePlate(value: string): string {
  return value.toUpperCase().replace(/\s+/g, ' ').trim();
}

function pad2(value: number): string {
  return value.toString().padStart(2, '0');
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function formatShortDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${pad2(hours)} h ${pad2(minutes)} min`;
}

// Helper functions for API data mapping
export function mapPrismaVehicleToVehicle(vehicle: VehicleWithAgent): Vehicle {
  const mappedType = 'Véhicule';
  const status = statusFromPrisma[vehicle.status] || 'Provisoire';
  // Calculate duration and amount
  const entryTime = new Date(vehicle.entryTime);
  const exitTime = vehicle.exitTime ? new Date(vehicle.exitTime) : null;
  let durationLabel = '00 h 00 min';
  let periods = 1;
  let amount = 0;
  
  if (exitTime) {
    const diffMs = exitTime.getTime() - entryTime.getTime();
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    periods = Math.ceil(diffHours / 24);
    durationLabel = formatDuration(diffHours * 60);
    amount = periods * 2000;
  } else {
    // Still parked - calculate current duration
    const now = new Date();
    const diffMs = now.getTime() - entryTime.getTime();
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    durationLabel = formatDuration(diffHours * 60);
    periods = Math.ceil(diffHours / 24);
    amount = periods * 2000;
  }
  
  return {
    id: vehicle.id,
    plate: normalizePlate(vehicle.plate),
    type: mappedType,
    brand: '',
    model: '',
    entryLabel: formatDateTime(entryTime),
    entryShort: formatShortDateTime(entryTime),
    durationLabel,
    periods,
    amount,
    agent: vehicle.agentName || 'Agent',
    status,
    sessionRef: `PK-${vehicle.id.substring(0, 8)}`,
    driverPhone: vehicle.driverPhone || ''
  };
}

export function mapPrismaUserToParkingUser(user: PrismaUser): ParkingUser {
  const roleMap: Record<string, string> = {
    ADMIN: 'Administrateur',
    SUPERVISOR: 'Superviseur',
    AGENT: 'Agent de guichet'
  };
  
  return {
    name: user.name,
    login: user.email.split('@')[0] || '',
    role: roleMap[user.role] || user.role,
    active: user.isActive
  };
}

export function mapPrismaTicketToHistory(ticket: TicketHistory): HistorySession {
  const isParked = ticket.isParked === true;
  const paymentMethod = ticket.payments?.[0]?.method ?? ticket.paymentMethod;
  const paymentMode = paymentMethod ? paymentModeFromPrisma[paymentMethod] || 'Espèces' : 'Espèces';
  
  let status: HistorySession['status'];
  if (isParked) {
    status = 'Provisoire';
  } else {
    status = ticket.status === 'PAID' ? 'Confirmé' : ticket.status === 'CANCELLED' ? 'Conflit' : 'Provisoire';
  }
  
  return {
    ref: isParked ? `PK-${ticket.id.substring(0, 8)}` : `PK-${ticket.id.substring(0, 8)}`,
    plate: normalizePlate(ticket.vehiclePlate || ''),
    entryLabel: formatShortDateTime(ticket.entryTime),
    exitLabel: isParked ? 'En cours' : formatShortDateTime(ticket.exitTime),
    durationLabel: formatDurationFromDates(ticket.entryTime, isParked ? undefined : ticket.exitTime),
    amount: ticket.amount || 0,
    payment: isParked ? '—' : paymentMode,
    agent: ticket.agentName || 'Agent',
    status,
    ticketRef: isParked ? `PK-${ticket.id.substring(0, 8)}` : `TK-${ticket.id.substring(0, 8)}`
  };
}

function formatDurationFromDates(entryTime: Date | string, exitTime?: Date | string): string {
  const entry = typeof entryTime === 'string' ? new Date(entryTime) : entryTime;
  if (!exitTime) {
    const now = new Date();
    const diffMs = now.getTime() - entry.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    return formatDuration(diffMins);
  }
  const exit = typeof exitTime === 'string' ? new Date(exitTime) : exitTime;
  const diffMs = exit.getTime() - entry.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  return formatDuration(diffMins);
}

export function useParkingStore() {
  const { get, post } = useApi();
  
  // Reactive states with default mock data that will be replaced by API data
  const vehicles = useState<Vehicle[]>('parking-vehicles', () => []);
  const history = useState<HistorySession[]>('parking-history', () => []);
  const transactions = useState<Transaction[]>('parking-transactions', () => []);
  const recentOperations = useState<RecentOperation[]>('parking-recent', () => []);
  const users = useState<ParkingUser[]>('parking-users', () => []);
  const audit = useState<AuditEntry[]>('parking-audit', () => []);
  const tarif = useState<number>('parking-tarif', () => 2000);
  const siteName = useState<string>('parking-site', () => 'HAKEYO');
  const online = useState<boolean>('parking-online', () => true);
  const pendingCount = useState<number>('parking-pending', () => 0);
  const lastTicket = useState<TicketData>('parking-last-ticket', () => ({
    ticketRef: 'TK-00000',
    sessionRef: 'PK-0000',
    plate: '—',
    vehicleLabel: '—',
    entryLabel: '—',
    exitLabel: '—',
    durationLabel: '—',
    periods: 0,
    unitAmount: 0,
    total: 0,
    paymentLabel: '—',
    agent: '—'
  }));
  const stats = useState<{ parked: number; exitedToday: number; enteredToday: number; total: number }>('parking-stats', () => ({ parked: 0, exitedToday: 0, enteredToday: 0, total: 0 }));
  const sessionCounter = useState<number>('parking-session-counter', () => 0);
  const ticketCounter = useState<number>('parking-ticket-counter', () => 0);
  const transactionCounter = useState<number>('parking-tx-counter', () => 0);

  // Loading and error states
  const isLoading = useState<boolean>('parking-loading', () => false);
  const error = useState<string | null>('parking-error', () => null);

  // Fetch functions
  async function fetchVehicles() {
    try {
      isLoading.value = true;
      error.value = null;
      const data = await get<{ data: VehicleWithAgent[]; total: number }>('/vehicles');
      const mappedVehicles = data.data.map(mapPrismaVehicleToVehicle);
      vehicles.value = mappedVehicles;
      pendingCount.value = mappedVehicles.filter(v => v.status === 'Provisoire').length;
      updateRecentOperations();
    } catch (err) {
      error.value = 'Erreur lors du chargement des véhicules';
      console.error('Error fetching vehicles:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchParkedVehicles() {
    try {
      isLoading.value = true;
      error.value = null;
      const data = await get<VehicleWithAgent[]>('/vehicles/parked');
      vehicles.value = data.map(mapPrismaVehicleToVehicle);
      pendingCount.value = vehicles.value.filter(v => v.status === 'Provisoire').length;
      updateRecentOperations();
    } catch (err) {
      error.value = 'Erreur lors du chargement des véhicules en cours';
      console.error('Error fetching parked vehicles:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchHistory() {
    try {
      isLoading.value = true;
      error.value = null;
      const response = await get<{ data: TicketHistory[]; total: number }>('/tickets/history');
      history.value = response.data.map(mapPrismaTicketToHistory);
    } catch (err) {
      error.value = 'Erreur lors du chargement de l\'historique';
      console.error('Error fetching history:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchTransactions() {
    try {
      isLoading.value = true;
      error.value = null;
      const response = await get<{ data: PaymentWithAgent[]; total: number }>('/payments');
      transactions.value = response.data.map((payment: PaymentWithAgent) => ({
        ref: payment.reference || `TX-${payment.id.substring(0, 8)}`,
        dateTimeLabel: formatShortDateTime(payment.paidAt || payment.createdAt),
        plate: payment.ticket?.vehiclePlate || '—',
        mode: paymentModeFromPrisma[payment.method] || 'Espèces',
        operatorRef: payment.reference || '—',
        agent: payment.agentName || 'Agent',
        amount: payment.amount || 0
      }));
    } catch (err) {
      error.value = 'Erreur lors du chargement des transactions';
      console.error('Error fetching transactions:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchUsers() {
    try {
      isLoading.value = true;
      error.value = null;
      const response = await get<{ data: PrismaUser[]; total: number }>('/users');
      users.value = response.data.map(mapPrismaUserToParkingUser);
    } catch (err: unknown) {
      // If 403 Forbidden, user doesn't have permission - use default/empty list
      const status = err instanceof ApiRequestError ? err.status : undefined;
      if (status === 403) {
        console.log('User does not have permission to view all users');
        users.value = [];
      } else {
        error.value = 'Erreur lors du chargement des utilisateurs';
        console.error('Error fetching users:', err);
      }
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchSettings() {
    try {
      isLoading.value = true;
      error.value = null;
      const data = await get<PrismaSetting>('/settings');
      if (data.ratePer24h) tarif.value = data.ratePer24h;
      if (data.parkingName) siteName.value = data.parkingName;
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchStats() {
    try {
      const data = await get<{ parked: number; exitedToday: number; enteredToday: number; total: number }>('/vehicles/stats');
      stats.value = { parked: data.parked || 0, exitedToday: data.exitedToday || 0, enteredToday: data.enteredToday || 0, total: data.total || 0 };
      pendingCount.value = data.parked || 0;
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }

  async function fetchAllData() {
    await Promise.all([
      fetchParkedVehicles(),
      fetchHistory(),
      fetchTransactions(),
      fetchUsers(),
      fetchSettings(),
      fetchStats()
    ]);
  }

  function updateRecentOperations() {
    const recent: RecentOperation[] = [];
    
    // Add recent exits from history
    history.value.slice(0, 5).forEach(h => {
      if (h.exitLabel) {
        recent.push({
          ref: h.ref,
          plate: h.plate,
          operation: 'Sortie et paiement',
          operationShort: `Sortie · ${h.payment} · ${h.exitLabel.split(' ')[1]}`,
          time: h.exitLabel.split(' ')[1] || '',
          payment: h.payment,
          status: h.status,
          amount: h.amount
        });
      }
    });
    
    // Add recent entries from vehicles
    vehicles.value.slice(0, 5).forEach(v => {
      if (v.status === 'Provisoire') {
        recent.push({
          ref: v.sessionRef,
          plate: v.plate,
          operation: 'Entrée véhicule',
          operationShort: `Entrée · ${v.type} · ${v.entryShort.split(' ')[1]}`,
          time: v.entryShort.split(' ')[1] || '',
          payment: '—',
          status: v.status,
          amount: null
        });
      }
    });
    
    // Sort by time (most recent first) and limit to 8
    recentOperations.value = recent
      .sort((a, b) => b.time.localeCompare(a.time))
      .slice(0, 8);
  }

  function nextSessionRef(): string {
    sessionCounter.value += 1;
    return `PK-${String(sessionCounter.value).padStart(4, '0')}`;
  }

  async function addEntry(payload: {
    plate: string;
    driverPhone: string;
  }): Promise<Vehicle> {
    try {
      // Create vehicle via API
      const response = await post<PrismaVehicle>('/vehicles', {
        plate: normalizePlate(payload.plate),
        type: 'CAR',
        driverPhone: payload.driverPhone
      });

      // Map the response to frontend Vehicle type
      const vehicle = mapPrismaVehicleToVehicle(response);
      
      // Update local state
      vehicles.value = [...vehicles.value, vehicle];
      pendingCount.value += 1;
      updateRecentOperations();
      
      return vehicle;
    } catch (err) {
      error.value = 'Erreur lors de l\'ajout du véhicule';
      console.error('Error adding vehicle:', err);
      throw err;
    }
  }

  function findVehicle(plate: string): Vehicle | undefined {
    const normalized = normalizePlate(plate);
    return vehicles.value.find(v => normalizePlate(v.plate) === normalized);
  }

  async function completeExit(vehicle: Vehicle, mode: PaymentMode, operatorRef: string): Promise<TicketData> {
    try {
      const now = new Date();
      const prismaPaymentMethod = paymentModeToPrisma[mode] || 'CASH';
      
      // Call API to exit vehicle
      const exitResponse = await post<PrismaVehicle & { ticketId?: string }>(`/vehicles/${vehicle.id}/exit`);
      
      // Create payment
      await post<PrismaPayment>('/payments', {
        ticketId: exitResponse.ticketId || vehicle.id,
        method: prismaPaymentMethod,
        amount: vehicle.amount,
        reference: operatorRef !== '—' ? operatorRef : undefined
      });

      // Update local state
      vehicles.value = vehicles.value.filter(v => v.id !== vehicle.id);
      pendingCount.value = Math.max(0, pendingCount.value - 1);
      
      // Create history entry
      const historyEntry: HistorySession = {
        ref: vehicle.sessionRef,
        plate: vehicle.plate,
        entryLabel: vehicle.entryShort,
        exitLabel: formatShortDateTime(now),
        durationLabel: vehicle.durationLabel,
        amount: vehicle.amount,
        payment: mode,
        agent: vehicle.agent,
        status: 'Confirmé',
        ticketRef: `TK-${vehicle.id.substring(0, 8)}`
      };
      history.value = [historyEntry, ...history.value];
      
      // Create transaction
      const transaction: Transaction = {
        ref: `TX-${String(transactionCounter.value).padStart(4, '0')}`,
        dateTimeLabel: formatShortDateTime(now),
        plate: vehicle.plate,
        mode,
        operatorRef: mode === 'Espèces' ? '—' : operatorRef.trim() || '—',
        agent: vehicle.agent,
        amount: vehicle.amount
      };
      transactions.value = [transaction, ...transactions.value];
      transactionCounter.value += 1;

      // Create ticket data
      const brandLabel = vehicle.brand ? (vehicle.brand.includes('Toyota') || vehicle.brand.includes('Honda') || vehicle.brand.includes('Kia') ? vehicle.brand : vehicle.brand) : '';
      const ticket: TicketData = {
        ticketRef: `TK-${String(ticketCounter.value).padStart(5, '0')}`,
        sessionRef: vehicle.sessionRef,
        plate: vehicle.plate,
        vehicleLabel: `${vehicle.type}${brandLabel ? ` · ${brandLabel}` : ''}`,
        entryLabel: vehicle.entryLabel,
        exitLabel: formatDateTime(now),
        durationLabel: vehicle.durationLabel,
        periods: vehicle.periods,
        unitAmount: tarif.value,
        total: vehicle.amount,
        paymentLabel: mode === 'Espèces' ? 'Espèces' : `${mode} · ${operatorRef.trim()}`,
        agent: vehicle.agent
      };
      lastTicket.value = ticket;
      ticketCounter.value += 1;
      
      updateRecentOperations();
      
      return ticket;
    } catch (err) {
      error.value = 'Erreur lors de la sortie du véhicule';
      console.error('Error completing exit:', err);
      throw err;
    }
  }

  function synchronize(): void {
    pendingCount.value = 0;
    vehicles.value = vehicles.value.map(v => (v.status === 'Provisoire' ? { ...v, status: 'Confirmé' as SessionStatus } : v));
    recentOperations.value = recentOperations.value.map(op =>
      op.status === 'Provisoire' ? { ...op, status: 'Confirmé' as SessionStatus } : op
    );
  }

  // Expose the same interface as before
  return {
    vehicles,
    history,
    transactions,
    recentOperations,
    users,
    audit,
    tarif,
    siteName,
    stats,
    online,
    pendingCount,
    lastTicket,
    isLoading,
    error,
    fetchVehicles,
    fetchParkedVehicles,
    fetchHistory,
    fetchTransactions,
    fetchUsers,
    fetchSettings,
    fetchStats,
    fetchAllData,
    nextSessionRef,
    addEntry,
    findVehicle,
    completeExit,
    synchronize
  };
}
