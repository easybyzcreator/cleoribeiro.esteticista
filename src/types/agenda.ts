export interface WeekdaySchedule {
  enabled: boolean;
  startTime: string;
  endTime: string;
  intervalMinutes: number;
  slots: string[];
}

export interface DateOverride {
  closed: boolean;
  startTime?: string;
  endTime?: string;
  intervalMinutes?: number;
  slots: string[];
  blockedSlots?: string[];
  note?: string;
}

export interface ManagedService {
  id: string;
  name: string;
  category: 'Facial' | 'Corporal';
  priceLabel: string;
  durationMinutes: number;
  durationLabel: string;
  notes: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
}

export interface ReservedRange {
  startMinutes: number;
  endMinutes: number;
  time: string;
  durationMinutes: number;
}

export const DEFAULT_STUDIO_WHATSAPP_PHONE = '+351 935 820 772';

export interface AgendaConfig {
  weeklySchedule: Record<string, WeekdaySchedule>;
  dateOverrides: Record<string, DateOverride>;
  whatsappPhone?: string;
  whatsappFooterMessage?: string;
  updatedAt: string;
}

export interface PublicAgendaPayload extends AgendaConfig {
  reservedSlots: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
  services: ManagedService[];
  servicesUpdatedAt?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface BookingServiceSummary {
  id: string;
  name: string;
  priceLabel: string;
  durationMinutes: number;
  durationLabel: string;
}

export interface BookingRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  treatmentId: string;
  treatmentIds?: string[];
  treatmentName: string;
  selectedServices?: BookingServiceSummary[];
  servicePrice?: string;
  serviceDuration?: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}

export const DEFAULT_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
];

export const DEFAULT_AVALIACAO_SERVICE: ManagedService = {
  id: 'avaliacao',
  name: 'Avaliação personalizada',
  category: 'Facial',
  priceLabel: 'Sob consulta',
  durationMinutes: 0,
  durationLabel: 'Sob avaliação',
  notes: 'Conversamos sobre seus objetivos e indicamos o protocolo ideal.',
  description:
    'Atendimento individualizado com Cléo Ribeiro no Porto para analisar sua pele ou objetivo corporal e montar um plano de tratamento sob medida.',
  active: true,
};

export const DEFAULT_SERVICES: ManagedService[] = [
  DEFAULT_AVALIACAO_SERVICE,
  {
    id: 'limpeza-cr-seda',
    name: 'Limpeza de Pele CR Seda',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 60,
    durationLabel: '60 min',
    notes: 'Método exclusivo, indolor, natural e apta para gestantes',
    active: true,
  },
  {
    id: 'perfect-stril',
    name: 'Perfect Stril',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 60,
    durationLabel: '60 min',
    notes: 'Fim das estrias · Até 90% de melhora, sem pigmentos',
    active: true,
  },
  {
    id: 'drenagem-renata-franca',
    name: 'Drenagem Renata França',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 60,
    durationLabel: '60 min',
    notes: 'Drenagem e modelagem corporal com resultado desde a 1.ª sessão',
    active: true,
  },
  {
    id: 'dermaplaning',
    name: 'Dermaplaning',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 45,
    durationLabel: '45 min',
    notes: 'Renovação e toque aveludado com luminosidade imediata',
    active: true,
  },
  {
    id: 'limpeza-tradicional',
    name: 'Limpeza de Pele Tradicional',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 60,
    durationLabel: '60 min',
    notes: 'Higienização facial completa e desobstrução dos poros',
    active: true,
  },
  {
    id: 'silk-skin',
    name: 'Silk Skin',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 50,
    durationLabel: '50 min',
    notes: 'Brilho saudável, hidratação e viço para a pele',
    active: true,
  },
  {
    id: 'radiofrequencia-facial',
    name: 'Radiofrequência Facial',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 45,
    durationLabel: '45 min',
    notes: 'Estímulo de colágeno e firmeza facial',
    active: true,
  },
  {
    id: 'hidra-gloss',
    name: 'Hidra Gloss',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 40,
    durationLabel: '40 min',
    notes: 'Hidratação e brilho labial regenerador',
    active: true,
  },
  {
    id: 'lash-lifting',
    name: 'Lash Lifting',
    category: 'Facial',
    priceLabel: 'Sob consulta',
    durationMinutes: 60,
    durationLabel: '60 min',
    notes: 'Curvatura e realce natural dos cílios',
    active: true,
  },
  {
    id: 'drenagem-linfatica',
    name: 'Drenagem Linfática',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 60,
    durationLabel: '60 min',
    notes: 'Leveza, relaxamento e redução de retenção de líquidos',
    active: true,
  },
  {
    id: 'depilacao-cera',
    name: 'Depilação a Cera',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 30,
    durationLabel: '30 min',
    notes: 'Prática e duradoura conforme a zona corporal',
    active: true,
  },
  {
    id: 'eletroestimulacao',
    name: 'Eletroestimulação',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 45,
    durationLabel: '45 min',
    notes: 'Tonicidade muscular e suporte ao contorno corporal',
    active: true,
  },
  {
    id: 'radiofrequencia-corporal',
    name: 'Radiofrequência Corporal',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 45,
    durationLabel: '45 min',
    notes: 'Firmeza e melhoria da qualidade da pele',
    active: true,
  },
  {
    id: 'lipocavitacao',
    name: 'Lipocavitação',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 45,
    durationLabel: '45 min',
    notes: 'Apoio à redução localizada e definição corporal',
    active: true,
  },
  {
    id: 'massagem-turbinada',
    name: 'Massagem Turbinada (Glúteos)',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 45,
    durationLabel: '45 min',
    notes: 'Modelagem, firmeza e realce da região dos glúteos',
    active: true,
  },
  {
    id: 'depilacao-laser',
    name: 'Depilação a Laser',
    category: 'Corporal',
    priceLabel: 'Sob consulta',
    durationMinutes: 30,
    durationLabel: '30 min',
    notes: 'Redução progressiva e duradoura dos pelos',
    active: true,
  },
];

export const DEFAULT_DEPILACAO_LASER_SERVICE: ManagedService =
  DEFAULT_SERVICES[DEFAULT_SERVICES.length - 1];

export const WEEKDAY_ORDER = ['1', '2', '3', '4', '5', '6', '0'] as const;

export const WEEKDAY_LABELS_PT: Record<string, string> = {
  '1': 'Segunda-feira',
  '2': 'Terça-feira',
  '3': 'Quarta-feira',
  '4': 'Quinta-feira',
  '5': 'Sexta-feira',
  '6': 'Sábado',
  '0': 'Domingo',
};

export function createDefaultAgenda(): AgendaConfig {
  return {
    weeklySchedule: {
      '1': {enabled: true, startTime: '09:00', endTime: '19:00', intervalMinutes: 60, slots: [...DEFAULT_SLOTS]},
      '2': {enabled: true, startTime: '09:00', endTime: '19:00', intervalMinutes: 60, slots: [...DEFAULT_SLOTS]},
      '3': {enabled: true, startTime: '09:00', endTime: '19:00', intervalMinutes: 60, slots: [...DEFAULT_SLOTS]},
      '4': {enabled: true, startTime: '09:00', endTime: '19:00', intervalMinutes: 60, slots: [...DEFAULT_SLOTS]},
      '5': {enabled: true, startTime: '09:00', endTime: '19:00', intervalMinutes: 60, slots: [...DEFAULT_SLOTS]},
      '6': {enabled: true, startTime: '09:00', endTime: '16:00', intervalMinutes: 90, slots: ['09:00', '10:30', '12:00', '13:30', '15:00']},
      '0': {enabled: false, startTime: '09:00', endTime: '13:00', intervalMinutes: 60, slots: []},
    },
    dateOverrides: {},
    updatedAt: new Date().toISOString(),
  };
}

export function timeToMinutes(hhmm: string): number {
  const match = hhmm.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateTimeSlots(
  startTime: string,
  endTime: string,
  intervalMinutes: number,
): string[] {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const step = Math.max(15, Math.min(240, Math.round(intervalMinutes || 60)));
  if (start < 0 || end < 0 || end <= start) return [];

  const result: string[] = [];
  for (let current = start; current <= end && result.length < 32; current += step) {
    result.push(minutesToTime(current));
  }
  return result;
}

export function formatDurationLabel(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return 'Sob avaliação';
  const rounded = Math.round(minutes);
  if (rounded < 60) return `${rounded} min`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

export function parseDurationLabelToMinutes(label?: string): number {
  if (!label) return 0;
  const text = label.toLowerCase();
  if (/avalia[cç][aã]o|consulta/.test(text) && !/\d/.test(text)) return 0;
  let total = 0;
  const hourMatch = text.match(/(\d+)\s*h/);
  const minMatch = text.match(/(\d+)\s*min/);
  if (hourMatch) total += Number(hourMatch[1]) * 60;
  if (minMatch) total += Number(minMatch[1]);
  if (total === 0) {
    const bareNumber = text.trim().match(/^(\d{1,3})$/);
    if (bareNumber) total = Number(bareNumber[1]);
  }
  return Number.isFinite(total) && total > 0 ? Math.min(480, Math.round(total)) : 0;
}

export function doesIntervalOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && startB < endA;
}

export function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function expandDateRange(startIso: string, endIso: string): string[] {
  const startMatch = startIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!startMatch) return [];
  const endKey = endIso && endIso >= startIso ? endIso : startIso;
  const endMatch = endKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!endMatch) return [];

  const cursor = new Date(Number(startMatch[1]), Number(startMatch[2]) - 1, Number(startMatch[3]));
  const end = new Date(Number(endMatch[1]), Number(endMatch[2]) - 1, Number(endMatch[3]));
  const days: string[] = [];
  while (cursor <= end && days.length < 180) {
    days.push(toIsoDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function isoToDisplayDate(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function sortAndUniqueSlots(slots: string[]): string[] {
  const unique = new Set<string>();
  for (const s of slots) {
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) {
      unique.add(s);
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

export function getClosingMinutesForDate(agenda: AgendaConfig, isoDate: string): number {
  const override = agenda.dateOverrides[isoDate];
  if (override) {
    if (override.closed) return -1;
    const explicitEnd = override.endTime ? timeToMinutes(override.endTime) : -1;
    if (explicitEnd >= 0) return explicitEnd;
    const configured = sortAndUniqueSlots(override.slots);
    if (configured.length === 0) return -1;
    return Math.max(...configured.map((s) => timeToMinutes(s)));
  }

  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return -1;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  const weekdayKey = String(dateObj.getDay());
  const weekday = agenda.weeklySchedule[weekdayKey];
  if (!weekday || !weekday.enabled) return -1;

  const explicitEnd = weekday.endTime ? timeToMinutes(weekday.endTime) : -1;
  if (explicitEnd >= 0) return explicitEnd;
  const configured = sortAndUniqueSlots(weekday.slots);
  if (configured.length === 0) return -1;
  return Math.max(...configured.map((s) => timeToMinutes(s)));
}

export function getSlotsForDate(
  agenda: AgendaConfig,
  isoDate: string,
  reservedForDate: string[] = [],
  reservedRangesForDate: ReservedRange[] = [],
  requestedDurationMinutes = 0,
): {
  open: boolean;
  slots: string[];
  allConfiguredSlots: string[];
  blockedSlots: string[];
  note?: string;
  isOverride: boolean;
} {
  const override = agenda.dateOverrides[isoDate];
  const reservedSet = new Set(reservedForDate);
  const closingMinutes = getClosingMinutesForDate(agenda, isoDate);

  const isSlotBlockedByBooking = (slot: string): boolean => {
    if (reservedSet.has(slot)) return true;
    const slotStart = timeToMinutes(slot);
    if (slotStart < 0 || reservedRangesForDate.length === 0) return false;
    if (requestedDurationMinutes > 0) {
      const slotEnd = slotStart + requestedDurationMinutes;
      return reservedRangesForDate.some((range) =>
        doesIntervalOverlap(slotStart, slotEnd, range.startMinutes, range.endMinutes),
      );
    }
    return reservedRangesForDate.some(
      (range) => slotStart >= range.startMinutes && slotStart < range.endMinutes,
    );
  };

  const exceedsClosingTime = (slot: string): boolean => {
    if (requestedDurationMinutes <= 0 || closingMinutes < 0) return false;
    const slotStart = timeToMinutes(slot);
    return slotStart < 0 || slotStart + requestedDurationMinutes > closingMinutes;
  };

  if (override) {
    if (override.closed) {
      return {
        open: false,
        slots: [],
        allConfiguredSlots: [],
        blockedSlots: [],
        note: override.note,
        isOverride: true,
      };
    }
    const configured = sortAndUniqueSlots(override.slots);
    const blocked = sortAndUniqueSlots(override.blockedSlots || []);
    const blockedSet = new Set(blocked);
    const available = configured.filter(
      (s) => !blockedSet.has(s) && !isSlotBlockedByBooking(s) && !exceedsClosingTime(s),
    );
    return {
      open: available.length > 0,
      slots: available,
      allConfiguredSlots: configured,
      blockedSlots: blocked,
      note: override.note,
      isOverride: true,
    };
  }

  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return {open: false, slots: [], allConfiguredSlots: [], blockedSlots: [], isOverride: false};
  }
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  const weekdayKey = String(dateObj.getDay());
  const weekday = agenda.weeklySchedule[weekdayKey];

  if (!weekday || !weekday.enabled) {
    return {open: false, slots: [], allConfiguredSlots: [], blockedSlots: [], isOverride: false};
  }

  const configured = sortAndUniqueSlots(weekday.slots);
  const available = configured.filter(
    (s) => !isSlotBlockedByBooking(s) && !exceedsClosingTime(s),
  );
  return {
    open: available.length > 0,
    slots: available,
    allConfiguredSlots: configured,
    blockedSlots: [],
    isOverride: false,
  };
}

export function summarizeRange(agenda: AgendaConfig, dayKeys: string[]): string {
  const active = dayKeys
    .map((k) => agenda.weeklySchedule[k])
    .filter((d): d is WeekdaySchedule => Boolean(d && d.enabled && d.slots.length > 0));

  if (active.length === 0) return 'Fechado';

  const allSlots = sortAndUniqueSlots(active.flatMap((d) => d.slots));
  if (allSlots.length === 0) return 'Fechado';

  const first = active.map((d) => d.startTime || allSlots[0]).sort()[0];
  const last = active
    .map((d) => d.endTime || allSlots[allSlots.length - 1])
    .sort()
    .slice(-1)[0];
  return first === last ? first : `${first} – ${last}`;
}

/**
 * Formats user input as a currency string with comma decimal separator (e.g. "580,90", "1.250,00").
 */
export function formatCurrencyMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (!digits) return '';
  const cents = Number(digits);
  const value = cents / 100;
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Converts a stored price label (e.g. "150", "€ 580,90", "Sob consulta") into mask-ready digits ("150,00", "580,90", "").
 */
export function priceLabelToMaskInput(priceLabel: string | undefined): string {
  if (!priceLabel) return '';
  const trimmed = priceLabel.trim();
  if (!trimmed || /sob\s+consulta/i.test(trimmed)) return '';
  const numericOnly = trimmed.replace(/[^\d.,]/g, '');
  if (!numericOnly) return '';

  // Handle "150" (no decimal separator) as euros whole amount -> 150,00
  if (!numericOnly.includes(',') && !numericOnly.includes('.')) {
    const parsed = Number(numericOnly);
    if (!Number.isFinite(parsed) || parsed <= 0) return '';
    return parsed.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // Handle comma decimal separator (pt-BR / pt-PT)
  const normalized = numericOnly.includes(',')
    ? numericOnly.replace(/\./g, '').replace(',', '.')
    : numericOnly;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return '';
  return parsed.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Converts a masked input value (e.g. "580,90") to the display price label (e.g. "€ 580,90" or "Sob consulta").
 */
export function maskInputToPriceLabel(masked: string): string {
  const trimmed = masked.trim();
  if (!trimmed) return 'Sob consulta';
  const formatted = formatCurrencyMask(trimmed);
  if (!formatted || formatted === '0,00') return 'Sob consulta';
  return `€ ${formatted}`;
}

/**
 * Ensures any price label shown in the UI formats raw integers consistently (e.g. "150" -> "€ 150,00").
 */
export function displayPriceLabel(priceLabel: string | undefined): string {
  if (!priceLabel) return 'Sob consulta';
  const trimmed = priceLabel.trim();
  if (!trimmed || /sob\s+consulta/i.test(trimmed)) return 'Sob consulta';
  if (/^\d+([.,]\d{1,2})?$/.test(trimmed)) {
    const parsed = Number(trimmed.replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0) {
      return `€ ${parsed.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
  }
  return trimmed;
}

/**
 * Parses a price label such as "€ 150,00" or "€ 1.250,50" into a numeric euro value.
 * Returns null for "Sob consulta" or non-numeric labels.
 */
export function parsePriceToNumber(priceLabel: string | undefined): number | null {
  if (!priceLabel) return null;
  const trimmed = priceLabel.trim();
  if (!trimmed || /sob\s+consulta/i.test(trimmed)) return null;
  const numericOnly = trimmed.replace(/[^\d.,]/g, '');
  if (!numericOnly) return null;
  const normalized = numericOnly.includes(',')
    ? numericOnly.replace(/\./g, '').replace(',', '.')
    : numericOnly;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function calculateDepositSummary(
  knownPriceTotal: number,
  hasConsultPrice: boolean,
): {
  depositAmount: number;
  depositLabel: string;
} {
  if (!Number.isFinite(knownPriceTotal) || knownPriceTotal <= 0) {
    return {depositAmount: 0, depositLabel: 'A combinar no WhatsApp'};
  }
  const depositAmount = Math.round(knownPriceTotal * 50) / 100;
  const formatted = depositAmount.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return {
    depositAmount,
    depositLabel: hasConsultPrice ? `€ ${formatted} + a combinar` : `€ ${formatted}`,
  };
}

/**
 * Sums durations and prices for one or more selected services.
 */
export function summarizeSelectedServices(
  services: Array<Pick<ManagedService, 'priceLabel' | 'durationMinutes'>>,
): {
  count: number;
  totalMinutes: number;
  hasConsultDuration: boolean;
  durationLabel: string;
  knownPriceTotal: number;
  hasConsultPrice: boolean;
  priceLabel: string;
  depositAmount: number;
  depositLabel: string;
} {
  let totalMinutes = 0;
  let hasConsultDuration = false;
  let knownPriceTotal = 0;
  let hasConsultPrice = false;

  for (const svc of services) {
    const mins = Number(svc.durationMinutes) || 0;
    if (mins > 0) {
      totalMinutes += mins;
    } else {
      hasConsultDuration = true;
    }

    const price = parsePriceToNumber(svc.priceLabel);
    if (price !== null) {
      knownPriceTotal += price;
    } else {
      hasConsultPrice = true;
    }
  }

  let durationLabel = 'Sob avaliação';
  if (totalMinutes > 0) {
    durationLabel = formatDurationLabel(totalMinutes);
    if (hasConsultDuration) durationLabel += ' + avaliação';
  }

  let priceLabel = 'Sob consulta';
  if (knownPriceTotal > 0) {
    const formatted = knownPriceTotal.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    priceLabel = hasConsultPrice ? `€ ${formatted} + sob consulta` : `€ ${formatted}`;
  }

  const {depositAmount, depositLabel} = calculateDepositSummary(knownPriceTotal, hasConsultPrice);

  return {
    count: services.length,
    totalMinutes,
    hasConsultDuration,
    durationLabel,
    knownPriceTotal,
    hasConsultPrice,
    priceLabel,
    depositAmount,
    depositLabel,
  };
}

/**
 * Builds a WhatsApp click-to-chat URL handling Portuguese (+351) and Brazilian (+55) numbers gracefully.
 */
export function normalizeWhatsappPhone(raw?: string): string {
  let digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.length === 9 && digits.startsWith('9')) {
    digits = `351${digits}`;
  } else if (
    (digits.length === 10 || digits.length === 11) &&
    !digits.startsWith('351') &&
    !digits.startsWith('55')
  ) {
    digits = `55${digits}`;
  }
  return digits;
}

export function buildTelHref(raw?: string): string {
  const digits = normalizeWhatsappPhone(raw || DEFAULT_STUDIO_WHATSAPP_PHONE);
  return digits ? `tel:+${digits}` : 'tel:+351935820772';
}

export function buildWhatsAppHref(phone: string, message: string): string {
  const digits = normalizeWhatsappPhone(phone);
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface WhatsAppSummaryParams {
  brandName: string;
  address: string;
  fullName: string;
  phone?: string;
  email: string;
  dateDisplay: string;
  time: string;
  endTime?: string;
  services: Array<{name: string; durationLabel: string; priceLabel: string}>;
  durationLabel: string;
  priceLabel: string;
  depositLabel?: string;
  notes?: string;
  footerMessage?: string;
}

/**
 * Formats a booking summary with WhatsApp bold (*text*) highlights and optional admin closing message.
 */
export function buildBookingWhatsAppSummary(params: WhatsAppSummaryParams): string {
  const timeText = params.endTime
    ? `${params.time} (término previsto às ${params.endTime})`
    : params.time;

  let resolvedDepositLabel = params.depositLabel?.trim() || '';
  if (!resolvedDepositLabel) {
    let knownTotal = 0;
    let hasConsult = false;
    for (const s of params.services) {
      const price = parsePriceToNumber(s.priceLabel);
      if (price !== null) {
        knownTotal += price;
      } else {
        hasConsult = true;
      }
    }
    if (knownTotal <= 0) {
      const fallbackTotal = parsePriceToNumber(params.priceLabel);
      if (fallbackTotal !== null) {
        knownTotal = fallbackTotal;
        hasConsult = /sob\s+consulta|a\s+combinar/i.test(params.priceLabel);
      }
    }
    resolvedDepositLabel = calculateDepositSummary(knownTotal, hasConsult).depositLabel;
  }

  const clientLines = [
    `*--- Dados do Cliente ---*`,
    `*Nome Completo:* ${params.fullName.trim()}`,
    params.phone?.trim() ? `*WhatsApp:* ${params.phone.trim()}` : '',
    `*E-mail:* ${params.email.trim()}`,
    params.notes?.trim() ? `*Observações:* ${params.notes.trim()}` : '',
  ].filter(Boolean);

  const serviceLines = params.services.map(
    (s) => `• ${s.name} (${s.durationLabel} · ${displayPriceLabel(s.priceLabel)})`,
  );

  const sections = [
    [
      `*Agendamento - Cléo Rodrigues - esteticista*`,
      `*Data:* ${params.dateDisplay} às ${timeText}`,
    ].join('\n'),
    clientLines.join('\n'),
    [`*--- Serviços Escolhidos ---*`, ...serviceLines].join('\n'),
    [
      `*Tempo total estimado:* ${params.durationLabel}`,
      `*Valor total estimado:* ${params.priceLabel}`,
      `*Sinal para confirmar (50% MB WAY):* ${resolvedDepositLabel}`,
    ].join('\n'),
    `*Endereço:* ${params.address}`,
  ];

  const footer = (params.footerMessage || '').trim();
  if (footer) {
    sections.push(footer);
  }

  return sections.join('\n\n');
}
