import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type {Request, Response, NextFunction} from 'express';

dotenv.config();

interface WeekdaySchedule {
  enabled: boolean;
  startTime: string;
  endTime: string;
  intervalMinutes: number;
  slots: string[];
}

interface DateOverride {
  closed: boolean;
  startTime?: string;
  endTime?: string;
  intervalMinutes?: number;
  slots: string[];
  blockedSlots?: string[];
  note?: string;
}

interface ManagedService {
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

interface ReservedRange {
  startMinutes: number;
  endMinutes: number;
  time: string;
  durationMinutes: number;
}

interface AgendaConfig {
  weeklySchedule: Record<string, WeekdaySchedule>;
  dateOverrides: Record<string, DateOverride>;
  whatsappPhone?: string;
  whatsappFooterMessage?: string;
  updatedAt: string;
}

type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

interface BookingServiceSummary {
  id: string;
  name: string;
  priceLabel: string;
  durationMinutes: number;
  durationLabel: string;
}

interface BookingRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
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

interface StoreData {
  adminUsername: string;
  passwordSalt: string | null;
  passwordHash: string | null;
  agenda: AgendaConfig;
  services: ManagedService[];
  servicesUpdatedAt?: string;
  bookings: BookingRecord[];
}

interface SessionEntry {
  username: string;
  expiresAt: number;
}

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'agenda-store.json');
const SERVICE_IMAGES_DIR = path.resolve(DATA_DIR, 'service-images');
const SERVICE_IMAGE_FILE_RE = /^[a-zA-Z0-9_-]{4,80}\.(webp|jpg|jpeg|png)$/;
const MAX_SERVICE_IMAGE_BYTES = 350 * 1024;

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 12;
const MAX_BOOKINGS = 500;
const MAX_OVERRIDES = 366;
const MAX_SLOTS_PER_DAY = 32;
const MAX_SERVICES = 100;

const DEFAULT_SLOTS = [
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

const DEFAULT_AVALIACAO_SERVICE: ManagedService = {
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

const DEFAULT_DEPILACAO_LASER_SERVICE: ManagedService = {
  id: 'depilacao-laser',
  name: 'Depilação a Laser',
  category: 'Corporal',
  priceLabel: 'Sob consulta',
  durationMinutes: 30,
  durationLabel: '30 min',
  notes: 'Redução progressiva e duradoura dos pelos',
  active: true,
};

const DEFAULT_SERVICES: ManagedService[] = [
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
  DEFAULT_DEPILACAO_LASER_SERVICE,
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sessions = new Map<string, SessionEntry>();
const authAttempts = new Map<string, {count: number; resetAt: number}>();

function createDefaultAgenda(): AgendaConfig {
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

function normalizeWeekdaySchedule(raw: Partial<WeekdaySchedule> | undefined): WeekdaySchedule {
  const slots = Array.isArray(raw?.slots)
    ? Array.from(new Set(raw.slots.filter((s): s is string => typeof s === 'string' && TIME_RE.test(s)))).sort()
    : [];
  const startTime =
    typeof raw?.startTime === 'string' && TIME_RE.test(raw.startTime)
      ? raw.startTime
      : slots[0] || '09:00';
  const endTime =
    typeof raw?.endTime === 'string' && TIME_RE.test(raw.endTime)
      ? raw.endTime
      : slots[slots.length - 1] || '19:00';
  const intervalMinutes =
    typeof raw?.intervalMinutes === 'number' && raw.intervalMinutes >= 15 && raw.intervalMinutes <= 240
      ? Math.round(raw.intervalMinutes)
      : 60;
  return {
    enabled: Boolean(raw?.enabled),
    startTime,
    endTime,
    intervalMinutes,
    slots,
  };
}

function formatDurationLabel(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return 'Sob avaliação';
  const rounded = Math.round(minutes);
  if (rounded < 60) return `${rounded} min`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

function timeToMinutes(hhmm: string): number {
  const match = hhmm.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

function parseDurationLabelToMinutes(label?: string): number {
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

function doesIntervalOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && startB < endA;
}

function getBookingDurationMinutes(booking: Pick<BookingRecord, 'selectedServices' | 'serviceDuration'>): number {
  if (Array.isArray(booking.selectedServices) && booking.selectedServices.length > 0) {
    const summed = booking.selectedServices.reduce(
      (acc, svc) => acc + Math.max(0, Number(svc.durationMinutes) || 0),
      0,
    );
    if (summed > 0) return Math.min(480, Math.round(summed));
  }
  const parsed = parseDurationLabelToMinutes(booking.serviceDuration);
  return parsed > 0 ? parsed : 60;
}

function getConfiguredUsername(): string {
  const fromEnv = (process.env.ADMIN_USERNAME || '').trim();
  return fromEnv || store.adminUsername || 'anonimo';
}

function getEnvPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function verifyPasswordAgainstHash(password: string, saltHex: string, expectedHashHex: string): boolean {
  const derived = Buffer.from(hashPassword(password, saltHex), 'hex');
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (y < 2024 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function sanitizeSlots(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string' || !TIME_RE.test(item.trim())) {
      return null;
    }
    unique.add(item.trim());
  }
  if (unique.size > MAX_SLOTS_PER_DAY) return null;
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

function sanitizeServiceImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 120_000 ? trimmed : '';
  }
  if (trimmed.length > 300) return '';
  if (trimmed.startsWith('/api/service-images/')) {
    const filename = trimmed.slice('/api/service-images/'.length);
    return SERVICE_IMAGE_FILE_RE.test(filename) ? `/api/service-images/${filename}` : '';
  }
  if (trimmed.startsWith('/src/assets/') && !trimmed.includes('..')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeServicesPayload(body: unknown): ManagedService[] | null {
  if (!body || typeof body !== 'object') return null;
  const rawList = (body as {services?: unknown}).services;
  if (!Array.isArray(rawList) || rawList.length > MAX_SERVICES) return null;

  const result: ManagedService[] = [];
  const usedIds = new Set<string>();

  for (const item of rawList) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    const rawName = typeof obj.name === 'string' ? obj.name.trim().slice(0, 120) : '';
    if (!rawName) return null;

    const category = obj.category === 'Corporal' ? 'Corporal' : 'Facial';
    const priceLabel =
      typeof obj.priceLabel === 'string' && obj.priceLabel.trim()
        ? obj.priceLabel.trim().slice(0, 40)
        : 'Sob consulta';
    const rawDuration = Number(obj.durationMinutes);
    const durationMinutes =
      Number.isFinite(rawDuration) && rawDuration >= 0 && rawDuration <= 480
        ? Math.round(rawDuration)
        : 0;
    const durationLabel =
      typeof obj.durationLabel === 'string' && obj.durationLabel.trim() && durationMinutes === 0
        ? obj.durationLabel.trim().slice(0, 40)
        : formatDurationLabel(durationMinutes);
    const notes = typeof obj.notes === 'string' ? obj.notes.trim().slice(0, 240) : '';
    const description =
      typeof obj.description === 'string' ? obj.description.trim().slice(0, 1200) : '';
    const imageUrl = sanitizeServiceImageUrl(obj.imageUrl);
    const active = typeof obj.active === 'boolean' ? obj.active : true;

    let id =
      typeof obj.id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(obj.id.trim())
        ? obj.id.trim()
        : `svc-${crypto.randomBytes(6).toString('hex')}`;
    if (usedIds.has(id)) {
      id = `svc-${crypto.randomBytes(6).toString('hex')}`;
    }
    usedIds.add(id);

    const entry: ManagedService = {
      id,
      name: rawName,
      category,
      priceLabel,
      durationMinutes,
      durationLabel,
      notes,
      active,
    };
    if (description) entry.description = description;
    if (imageUrl) entry.imageUrl = imageUrl;
    result.push(entry);
  }

  return result;
}

function ensureStore(): StoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<StoreData>;
      const fallbackAgenda = createDefaultAgenda();
      const rawWeekly = parsed.agenda?.weeklySchedule || {};
      const normalizedWeekly: Record<string, WeekdaySchedule> = {};
      for (let i = 0; i <= 6; i += 1) {
        const key = String(i);
        normalizedWeekly[key] = normalizeWeekdaySchedule(rawWeekly[key] || fallbackAgenda.weeklySchedule[key]);
      }

      const agenda: AgendaConfig = {
        weeklySchedule: normalizedWeekly,
        dateOverrides: parsed.agenda?.dateOverrides && typeof parsed.agenda.dateOverrides === 'object'
          ? parsed.agenda.dateOverrides
          : {},
        whatsappPhone:
          typeof parsed.agenda?.whatsappPhone === 'string'
            ? parsed.agenda.whatsappPhone.trim().slice(0, 40)
            : '',
        whatsappFooterMessage:
          typeof parsed.agenda?.whatsappFooterMessage === 'string'
            ? parsed.agenda.whatsappFooterMessage.slice(0, 600)
            : '',
        updatedAt: typeof parsed.agenda?.updatedAt === 'string'
          ? parsed.agenda.updatedAt
          : new Date().toISOString(),
      };

      const loadedServices =
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : DEFAULT_SERVICES.map((s) => ({...s}));
      const withAvaliacao = loadedServices.some((s) => s.id === 'avaliacao')
        ? loadedServices
        : [{...DEFAULT_AVALIACAO_SERVICE}, ...loadedServices];
      const services = withAvaliacao.some((s) => s.id === 'depilacao-laser')
        ? withAvaliacao
        : [...withAvaliacao, {...DEFAULT_DEPILACAO_LASER_SERVICE}];

      return {
        adminUsername:
          typeof parsed.adminUsername === 'string' && parsed.adminUsername.trim()
            ? parsed.adminUsername.trim()
            : 'anonimo',
        passwordSalt: typeof parsed.passwordSalt === 'string' ? parsed.passwordSalt : null,
        passwordHash: typeof parsed.passwordHash === 'string' ? parsed.passwordHash : null,
        agenda,
        services,
        servicesUpdatedAt:
          typeof parsed.servicesUpdatedAt === 'string' ? parsed.servicesUpdatedAt : undefined,
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings.slice(0, MAX_BOOKINGS) : [],
      };
    }
  } catch {
    // Fall back to fresh default store if unreadable.
  }

  return {
    adminUsername: 'anonimo',
    passwordSalt: null,
    passwordHash: null,
    agenda: createDefaultAgenda(),
    services: DEFAULT_SERVICES.map((s) => ({...s})),
    bookings: [],
  };
}

let store: StoreData = ensureStore();

function persistStore(next: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), {encoding: 'utf8', mode: 0o600});
  fs.renameSync(tmpPath, STORE_PATH);
  store = next;
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(token);
    }
  }
}

function issueSession(username: string): string {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = authAttempts.get(ip);
  if (!current || current.resetAt <= now) {
    authAttempts.set(ip, {count: 1, resetAt: now + RATE_WINDOW_MS});
    return true;
  }
  if (current.count >= RATE_MAX_ATTEMPTS) {
    return false;
  }
  current.count += 1;
  return true;
}

function clearRateLimit(ip: string): void {
  authAttempts.delete(ip);
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  pruneExpiredSessions();
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({error: 'Sessão inválida ou expirada.'});
    return;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(token);
    res.status(401).json({error: 'Sessão inválida ou expirada.'});
    return;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  next();
}

function getConfiguredSlotsForIsoDate(isoDate: string): string[] {
  const override = store.agenda.dateOverrides[isoDate];
  if (override) {
    if (override.closed) return [];
    const blocked = new Set(override.blockedSlots || []);
    return override.slots.filter((s) => !blocked.has(s));
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const weekdayKey = String(new Date(y, m - 1, d).getDay());
  const dayCfg = store.agenda.weeklySchedule[weekdayKey];
  if (!dayCfg || !dayCfg.enabled) return [];
  return dayCfg.slots;
}

function getReservedRangesMap(): Record<string, ReservedRange[]> {
  const map: Record<string, ReservedRange[]> = {};
  for (const booking of store.bookings) {
    if (booking.status === 'cancelled') continue;
    const startMinutes = timeToMinutes(booking.time);
    if (startMinutes < 0) continue;
    const durationMinutes = getBookingDurationMinutes(booking);
    if (!map[booking.date]) {
      map[booking.date] = [];
    }
    map[booking.date].push({
      startMinutes,
      endMinutes: startMinutes + durationMinutes,
      time: booking.time,
      durationMinutes,
    });
  }
  for (const list of Object.values(map)) {
    list.sort((a, b) => a.startMinutes - b.startMinutes);
  }
  return map;
}

function getReservedSlotsMap(): Record<string, string[]> {
  const rangesMap = getReservedRangesMap();
  const map: Record<string, Set<string>> = {};

  for (const [date, ranges] of Object.entries(rangesMap)) {
    const slotSet = new Set<string>();
    const configured = getConfiguredSlotsForIsoDate(date);
    for (const r of ranges) {
      slotSet.add(r.time);
      for (const s of configured) {
        const start = timeToMinutes(s);
        if (start >= r.startMinutes && start < r.endMinutes) {
          slotSet.add(s);
        }
      }
    }
    map[date] = slotSet;
  }

  const result: Record<string, string[]> = {};
  for (const [date, set] of Object.entries(map)) {
    result[date] = Array.from(set).sort((a, b) => a.localeCompare(b));
  }
  return result;
}

function getClosingMinutesForIsoDate(isoDate: string): number {
  const override = store.agenda.dateOverrides[isoDate];
  if (override) {
    if (override.closed) return -1;
    const explicitEnd = override.endTime ? timeToMinutes(override.endTime) : -1;
    if (explicitEnd >= 0) return explicitEnd;
    if (override.slots.length === 0) return -1;
    return Math.max(...override.slots.map((s) => timeToMinutes(s)));
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const weekdayKey = String(new Date(y, m - 1, d).getDay());
  const dayCfg = store.agenda.weeklySchedule[weekdayKey];
  if (!dayCfg || !dayCfg.enabled) return -1;
  const explicitEnd = dayCfg.endTime ? timeToMinutes(dayCfg.endTime) : -1;
  if (explicitEnd >= 0) return explicitEnd;
  if (dayCfg.slots.length === 0) return -1;
  return Math.max(...dayCfg.slots.map((s) => timeToMinutes(s)));
}

function exceedsClosingTimeForIsoDate(
  isoDate: string,
  time: string,
  durationMinutes: number,
): boolean {
  if (durationMinutes <= 0) return false;
  const closingMinutes = getClosingMinutesForIsoDate(isoDate);
  if (closingMinutes < 0) return false;
  const candidateStart = timeToMinutes(time);
  return candidateStart < 0 || candidateStart + durationMinutes > closingMinutes;
}

function isSlotAvailableForBooking(
  isoDate: string,
  time: string,
  durationMinutes = 60,
  excludeBookingId?: string,
  closingDurationMinutes?: number,
): boolean {
  const configured = getConfiguredSlotsForIsoDate(isoDate);
  if (!configured.includes(time)) return false;

  const candidateStart = timeToMinutes(time);
  if (candidateStart < 0) return false;
  const candidateDuration = durationMinutes > 0 ? durationMinutes : 60;
  const candidateEnd = candidateStart + candidateDuration;

  const closingCheckDuration =
    closingDurationMinutes !== undefined ? closingDurationMinutes : durationMinutes;
  if (exceedsClosingTimeForIsoDate(isoDate, time, closingCheckDuration)) {
    return false;
  }

  const hasConflict = store.bookings.some((b) => {
    if (b.status === 'cancelled' || b.id === excludeBookingId || b.date !== isoDate) {
      return false;
    }
    const existingStart = timeToMinutes(b.time);
    if (existingStart < 0) return b.time === time;
    const existingEnd = existingStart + getBookingDurationMinutes(b);
    return doesIntervalOverlap(candidateStart, candidateEnd, existingStart, existingEnd);
  });
  return !hasConflict;
}

function sanitizeAgendaPayload(body: unknown): AgendaConfig | null {
  if (!body || typeof body !== 'object') return null;
  const candidate = body as {weeklySchedule?: unknown; dateOverrides?: unknown};
  if (!candidate.weeklySchedule || typeof candidate.weeklySchedule !== 'object') return null;

  const rawWeekly = candidate.weeklySchedule as Record<string, unknown>;
  const weeklySchedule: Record<string, WeekdaySchedule> = {};

  for (let i = 0; i <= 6; i += 1) {
    const key = String(i);
    const rawDay = rawWeekly[key];
    if (!rawDay || typeof rawDay !== 'object') return null;
    const dayObj = rawDay as {
      enabled?: unknown;
      startTime?: unknown;
      endTime?: unknown;
      intervalMinutes?: unknown;
      slots?: unknown;
    };
    if (typeof dayObj.enabled !== 'boolean') return null;
    const cleanSlots = sanitizeSlots(dayObj.slots);
    if (cleanSlots === null) return null;

    const startTime =
      typeof dayObj.startTime === 'string' && TIME_RE.test(dayObj.startTime)
        ? dayObj.startTime
        : cleanSlots[0] || '09:00';
    const endTime =
      typeof dayObj.endTime === 'string' && TIME_RE.test(dayObj.endTime)
        ? dayObj.endTime
        : cleanSlots[cleanSlots.length - 1] || '19:00';
    const intervalMinutes =
      typeof dayObj.intervalMinutes === 'number' &&
      dayObj.intervalMinutes >= 15 &&
      dayObj.intervalMinutes <= 240
        ? Math.round(dayObj.intervalMinutes)
        : 60;

    weeklySchedule[key] = {
      enabled: dayObj.enabled,
      startTime,
      endTime,
      intervalMinutes,
      slots: cleanSlots,
    };
  }

  const dateOverrides: Record<string, DateOverride> = {};
  if (candidate.dateOverrides !== undefined) {
    if (!candidate.dateOverrides || typeof candidate.dateOverrides !== 'object') return null;
    const entries = Object.entries(candidate.dateOverrides as Record<string, unknown>);
    if (entries.length > MAX_OVERRIDES) return null;

    for (const [dateKey, rawOverride] of entries) {
      if (!isValidIsoDate(dateKey)) return null;
      if (!rawOverride || typeof rawOverride !== 'object') return null;
      const ov = rawOverride as {
        closed?: unknown;
        startTime?: unknown;
        endTime?: unknown;
        intervalMinutes?: unknown;
        slots?: unknown;
        blockedSlots?: unknown;
        note?: unknown;
      };
      if (typeof ov.closed !== 'boolean') return null;
      const cleanSlots = ov.closed ? [] : sanitizeSlots(ov.slots);
      if (cleanSlots === null) return null;

      let blockedSlots: string[] | undefined;
      if (!ov.closed && ov.blockedSlots !== undefined) {
        const cleanBlocked = sanitizeSlots(ov.blockedSlots);
        if (cleanBlocked === null) return null;
        if (cleanBlocked.length > 0) blockedSlots = cleanBlocked;
      }

      const startTime =
        !ov.closed && typeof ov.startTime === 'string' && TIME_RE.test(ov.startTime)
          ? ov.startTime
          : undefined;
      const endTime =
        !ov.closed && typeof ov.endTime === 'string' && TIME_RE.test(ov.endTime)
          ? ov.endTime
          : undefined;
      const intervalMinutes =
        !ov.closed &&
        typeof ov.intervalMinutes === 'number' &&
        ov.intervalMinutes >= 15 &&
        ov.intervalMinutes <= 240
          ? Math.round(ov.intervalMinutes)
          : undefined;

      const note =
        typeof ov.note === 'string' && ov.note.trim()
          ? ov.note.trim().slice(0, 140)
          : undefined;

      const entry: DateOverride = {closed: ov.closed, slots: cleanSlots};
      if (startTime) entry.startTime = startTime;
      if (endTime) entry.endTime = endTime;
      if (intervalMinutes) entry.intervalMinutes = intervalMinutes;
      if (blockedSlots) entry.blockedSlots = blockedSlots;
      if (note) entry.note = note;
      dateOverrides[dateKey] = entry;
    }
  }

  const result: AgendaConfig = {
    weeklySchedule,
    dateOverrides,
    whatsappPhone:
      typeof store.agenda.whatsappPhone === 'string' ? store.agenda.whatsappPhone : '',
    whatsappFooterMessage:
      typeof store.agenda.whatsappFooterMessage === 'string'
        ? store.agenda.whatsappFooterMessage
        : '',
    updatedAt: new Date().toISOString(),
  };
  return result;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Route-scoped higher limit solely for compressed service image uploads
  app.post(
    '/api/admin/service-image',
    express.json({limit: '700kb'}),
    requireAdminAuth,
    (req, res) => {
      const body = req.body as {serviceId?: unknown; dataUrl?: unknown} | undefined;
      const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';
      const match = dataUrl.match(/^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({error: 'Formato de imagem inválido. Envie JPG, PNG ou WebP.'});
        return;
      }

      const rawFormat = match[1];
      const ext = rawFormat === 'jpeg' ? 'jpg' : rawFormat;
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > MAX_SERVICE_IMAGE_BYTES) {
        res.status(400).json({error: 'A imagem comprimida excede o limite permitido (350 KB).'});
        return;
      }

      const rawServiceId =
        typeof body?.serviceId === 'string'
          ? body.serviceId
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9_-]/g, '')
              .slice(0, 32)
          : 'svc';
      const safePrefix = rawServiceId.length >= 2 ? rawServiceId : 'svc';
      const filename = `${safePrefix}-${crypto.randomBytes(4).toString('hex')}.${ext}`;

      if (!SERVICE_IMAGE_FILE_RE.test(filename)) {
        res.status(400).json({error: 'Nome de arquivo inválido.'});
        return;
      }

      if (!fs.existsSync(SERVICE_IMAGES_DIR)) {
        fs.mkdirSync(SERVICE_IMAGES_DIR, {recursive: true});
      }
      const targetPath = path.resolve(SERVICE_IMAGES_DIR, filename);
      if (!targetPath.startsWith(`${SERVICE_IMAGES_DIR}${path.sep}`)) {
        res.status(400).json({error: 'Caminho de arquivo inválido.'});
        return;
      }

      fs.writeFileSync(targetPath, buffer);
      res.status(201).json({
        ok: true,
        imageUrl: `/api/service-images/${filename}`,
      });
    },
  );

  // Admin: update services catalog (higher limit to accept portable compressed thumbnails)
  app.put('/api/admin/services', express.json({limit: '1mb'}), requireAdminAuth, (req, res) => {
    const cleanServices = sanitizeServicesPayload(req.body);
    if (!cleanServices) {
      res.status(400).json({error: 'Lista de serviços inválida. Verifique os nomes preenchidos.'});
      return;
    }

    const servicesUpdatedAt = new Date().toISOString();
    persistStore({
      ...store,
      services: cleanServices,
      servicesUpdatedAt,
    });

    res.json({
      ok: true,
      services: store.services,
      servicesUpdatedAt,
    });
  });

  app.use(express.json({limit: '160kb'}));

  // Public serving endpoint for compressed service images
  app.get('/api/service-images/:filename', (req, res) => {
    const filename = req.params.filename || '';
    if (!SERVICE_IMAGE_FILE_RE.test(filename)) {
      res.status(404).json({error: 'Imagem não encontrada.'});
      return;
    }
    const targetPath = path.resolve(SERVICE_IMAGES_DIR, filename);
    if (!targetPath.startsWith(`${SERVICE_IMAGES_DIR}${path.sep}`) || !fs.existsSync(targetPath)) {
      res.status(404).json({error: 'Imagem não encontrada.'});
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(targetPath);
  });

  // Public agenda & active services endpoint (no PII exposed)
  app.get('/api/agenda', (_req, res) => {
    res.json({
      weeklySchedule: store.agenda.weeklySchedule,
      dateOverrides: store.agenda.dateOverrides,
      whatsappPhone: store.agenda.whatsappPhone || '',
      whatsappFooterMessage: store.agenda.whatsappFooterMessage || '',
      updatedAt: store.agenda.updatedAt,
      reservedSlots: getReservedSlotsMap(),
      reservedRanges: getReservedRangesMap(),
      services: store.services.filter((s) => s.active),
      servicesUpdatedAt: store.servicesUpdatedAt,
    });
  });

  // Public booking submission endpoint
  app.post('/api/bookings', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({error: 'Dados de agendamento inválidos.'});
      return;
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    const treatmentId = typeof body.treatmentId === 'string' ? body.treatmentId.trim().slice(0, 80) : '';
    const rawTreatmentIds = Array.isArray(body.treatmentIds)
      ? Array.from(
          new Set(
            body.treatmentIds
              .filter((v): v is string => typeof v === 'string')
              .map((v) => v.trim().slice(0, 80))
              .filter(Boolean),
          ),
        ).slice(0, 20)
      : [];
    const requestedIds = rawTreatmentIds.length > 0 ? rawTreatmentIds : treatmentId ? [treatmentId] : [];
    const treatmentName = typeof body.treatmentName === 'string' ? body.treatmentName.trim().slice(0, 240) : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 600) : '';

    if (!fullName || !EMAIL_RE.test(email) || !isValidIsoDate(date) || !TIME_RE.test(time) || requestedIds.length === 0) {
      res.status(400).json({error: 'Preencha todos os campos obrigatórios corretamente.'});
      return;
    }

    const resolvedServices: BookingServiceSummary[] = [];
    for (const rid of requestedIds) {
      const matched = store.services.find((s) => s.id === rid && s.active);
      if (matched) {
        resolvedServices.push({
          id: matched.id,
          name: matched.name,
          priceLabel: matched.priceLabel || 'Sob consulta',
          durationMinutes: Number(matched.durationMinutes) || 0,
          durationLabel: matched.durationLabel || formatDurationLabel(Number(matched.durationMinutes) || 0),
        });
        continue;
      }
      if (rid === 'avaliacao' && !store.services.some((s) => s.id === 'avaliacao')) {
        resolvedServices.push({
          id: 'avaliacao',
          name: DEFAULT_AVALIACAO_SERVICE.name,
          priceLabel: DEFAULT_AVALIACAO_SERVICE.priceLabel,
          durationMinutes: DEFAULT_AVALIACAO_SERVICE.durationMinutes,
          durationLabel: DEFAULT_AVALIACAO_SERVICE.durationLabel,
        });
      }
    }

    let totalMinutes = 0;
    let hasConsultDuration = false;
    let knownPriceTotal = 0;
    let hasConsultPrice = false;

    for (const svc of resolvedServices) {
      if (svc.durationMinutes > 0) {
        totalMinutes += svc.durationMinutes;
      } else {
        hasConsultDuration = true;
      }
      const trimmedPrice = (svc.priceLabel || '').trim();
      if (!trimmedPrice || /sob\s+consulta/i.test(trimmedPrice)) {
        hasConsultPrice = true;
      } else {
        const numericOnly = trimmedPrice.replace(/[^\d.,]/g, '');
        const normalized = numericOnly.includes(',')
          ? numericOnly.replace(/\./g, '').replace(',', '.')
          : numericOnly;
        const parsedPrice = Number(normalized);
        if (Number.isFinite(parsedPrice) && parsedPrice > 0) {
          knownPriceTotal += parsedPrice;
        } else {
          hasConsultPrice = true;
        }
      }
    }

    const effectiveDurationMinutes = totalMinutes > 0 ? totalMinutes : 60;
    if (exceedsClosingTimeForIsoDate(date, time, totalMinutes)) {
      res.status(409).json({
        error:
          'Os serviços escolhidos ultrapassam o horário final de atendimento deste dia. Escolha um horário mais cedo ou outra data.',
      });
      return;
    }
    if (!isSlotAvailableForBooking(date, time, effectiveDurationMinutes, undefined, totalMinutes)) {
      res.status(409).json({
        error:
          'Este horário conflita com outro agendamento já reservado considerando a duração total dos serviços escolhidos. Escolha outro horário.',
      });
      return;
    }

    const resolvedName =
      resolvedServices.length > 0
        ? resolvedServices.map((s) => s.name).join(' + ').slice(0, 240)
        : treatmentName || 'Tratamento';
    const resolvedPrice =
      knownPriceTotal > 0
        ? `€ ${knownPriceTotal.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}${hasConsultPrice ? ' + sob consulta' : ''}`
        : 'Sob consulta';
    const resolvedDuration =
      totalMinutes > 0
        ? `${formatDurationLabel(totalMinutes)}${hasConsultDuration ? ' + avaliação' : ''}`
        : 'Sob avaliação';

    const record: BookingRecord = {
      id: crypto.randomUUID(),
      fullName,
      email,
      phone,
      date,
      time,
      treatmentId: requestedIds[0],
      treatmentIds: requestedIds,
      treatmentName: resolvedName,
      selectedServices: resolvedServices.length > 0 ? resolvedServices : undefined,
      servicePrice: resolvedPrice,
      serviceDuration: resolvedDuration,
      notes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const nextBookings = [record, ...store.bookings].slice(0, MAX_BOOKINGS);
    persistStore({
      ...store,
      bookings: nextBookings,
    });

    res.status(201).json({
      ok: true,
      id: record.id,
      booking: record,
      reservedSlots: getReservedSlotsMap(),
      reservedRanges: getReservedRangesMap(),
    });
  });

  // Admin auth status
  app.get('/api/admin/status', (_req, res) => {
    const envPassword = getEnvPassword();
    const envOverrideActive = envPassword.length > 0;
    const hasSavedPassword = Boolean(store.passwordHash && store.passwordSalt);
    res.json({
      setupRequired: !envOverrideActive && !hasSavedPassword,
      envOverrideActive,
      username: getConfiguredUsername(),
    });
  });

  // One-time first-run password setup
  app.post('/api/admin/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({error: 'Muitas tentativas. Aguarde alguns minutos.'});
      return;
    }

    const envOverrideActive = getEnvPassword().length > 0;
    if (envOverrideActive || (store.passwordHash && store.passwordSalt)) {
      res.status(409).json({error: 'A senha de administrador já foi configurada. Faça login.'});
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const username =
      typeof body?.username === 'string' && body.username.trim()
        ? body.username.trim().slice(0, 60)
        : 'anonimo';
    const password = typeof body?.password === 'string' ? body.password : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (password.length < 6 || password.length > 128) {
      res.status(400).json({error: 'A senha deve ter entre 6 e 128 caracteres.'});
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({error: 'As senhas não coincidem.'});
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);

    persistStore({
      ...store,
      adminUsername: username,
      passwordSalt: salt,
      passwordHash: hash,
    });

    clearRateLimit(ip);
    const token = issueSession(username);
    res.status(201).json({token, username});
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({error: 'Muitas tentativas. Aguarde alguns minutos.'});
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({error: 'Informe usuário e senha.'});
      return;
    }

    const expectedUsername = getConfiguredUsername();
    const envPassword = getEnvPassword();

    let passwordMatches = false;
    if (envPassword.length > 0) {
      passwordMatches = safeCompareStrings(password, envPassword);
    } else if (store.passwordHash && store.passwordSalt) {
      passwordMatches = verifyPasswordAgainstHash(password, store.passwordSalt, store.passwordHash);
    } else {
      res.status(409).json({error: 'Defina a senha inicial primeiro.'});
      return;
    }

    const usernameMatches = safeCompareStrings(username.toLowerCase(), expectedUsername.toLowerCase());
    if (!usernameMatches || !passwordMatches) {
      res.status(401).json({error: 'Usuário ou senha incorretos.'});
      return;
    }

    clearRateLimit(ip);
    const token = issueSession(expectedUsername);
    res.json({token, username: expectedUsername});
  });

  // Admin logout
  app.post('/api/admin/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ok: true});
  });

  // Change password (protected)
  app.post('/api/admin/change-password', requireAdminAuth, (req, res) => {
    if (getEnvPassword().length > 0) {
      res.status(400).json({
        error:
          'A senha está definida na variável de ambiente ADMIN_PASSWORD (Secrets). Altere-a nas configurações do servidor.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!store.passwordHash || !store.passwordSalt) {
      res.status(409).json({error: 'Nenhuma senha configurada ainda.'});
      return;
    }
    if (!verifyPasswordAgainstHash(currentPassword, store.passwordSalt, store.passwordHash)) {
      res.status(401).json({error: 'A senha atual está incorreta.'});
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({error: 'A nova senha deve ter entre 6 e 128 caracteres.'});
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({error: 'A confirmação da nova senha não coincide.'});
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(newPassword, salt);

    persistStore({
      ...store,
      passwordSalt: salt,
      passwordHash: hash,
    });

    const currentToken = getBearerToken(req);
    for (const token of Array.from(sessions.keys())) {
      if (token !== currentToken) {
        sessions.delete(token);
      }
    }

    res.json({ok: true});
  });

  // Admin: get full agenda, services & bookings
  app.get('/api/admin/agenda', requireAdminAuth, (_req, res) => {
    res.json({
      agenda: store.agenda,
      services: store.services,
      bookings: store.bookings,
      reservedSlots: getReservedSlotsMap(),
      reservedRanges: getReservedRangesMap(),
    });
  });

  // Admin: update agenda
  app.put('/api/admin/agenda', requireAdminAuth, (req, res) => {
    const cleanAgenda = sanitizeAgendaPayload(req.body);
    if (!cleanAgenda) {
      res.status(400).json({error: 'Configuração de agenda inválida.'});
      return;
    }

    persistStore({
      ...store,
      agenda: cleanAgenda,
    });

    res.json({
      ok: true,
      agenda: store.agenda,
      reservedSlots: getReservedSlotsMap(),
      reservedRanges: getReservedRangesMap(),
    });
  });

  // Admin: update WhatsApp phone & closing footer message stored inside agenda config
  app.put('/api/admin/whatsapp-message', requireAdminAuth, (req, res) => {
    const body = req.body as {message?: unknown; phone?: unknown} | undefined;
    const message =
      typeof body?.message === 'string' ? body.message.trim().slice(0, 600) : '';
    const phone =
      typeof body?.phone === 'string'
        ? body.phone.trim().slice(0, 40)
        : store.agenda.whatsappPhone || '';

    const nextAgenda: AgendaConfig = {
      ...store.agenda,
      whatsappPhone: phone,
      whatsappFooterMessage: message,
      updatedAt: new Date().toISOString(),
    };

    persistStore({
      ...store,
      agenda: nextAgenda,
    });

    res.json({
      ok: true,
      agenda: store.agenda,
    });
  });



  // Admin: update booking status and/or details
  app.patch('/api/admin/bookings/:id', requireAdminAuth, (req, res) => {
    const id = req.params.id;
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({error: 'Dados de atualização inválidos.'});
      return;
    }

    const idx = store.bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({error: 'Agendamento não encontrado.'});
      return;
    }

    const current = store.bookings[idx];
    const previousDate = current.date;

    const nextStatus: BookingStatus =
      body.status === undefined
        ? current.status
        : body.status === 'pending' || body.status === 'confirmed' || body.status === 'cancelled'
          ? body.status
          : ('' as BookingStatus);
    if (!nextStatus) {
      res.status(400).json({error: 'Status inválido.'});
      return;
    }

    const fullName =
      body.fullName !== undefined
        ? typeof body.fullName === 'string'
          ? body.fullName.trim().slice(0, 120)
          : ''
        : current.fullName;
    if (!fullName) {
      res.status(400).json({error: 'Informe o nome completo do cliente.'});
      return;
    }

    const email =
      body.email !== undefined
        ? typeof body.email === 'string'
          ? body.email.trim().slice(0, 160)
          : ''
        : current.email;
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({error: 'Informe um e-mail válido.'});
      return;
    }

    const phone =
      body.phone !== undefined
        ? typeof body.phone === 'string'
          ? body.phone.trim().slice(0, 40)
          : current.phone
        : current.phone;

    const date =
      body.date !== undefined
        ? typeof body.date === 'string'
          ? body.date.trim()
          : ''
        : current.date;
    if (!isValidIsoDate(date)) {
      res.status(400).json({error: 'Data inválida.'});
      return;
    }

    const time =
      body.time !== undefined
        ? typeof body.time === 'string'
          ? body.time.trim()
          : ''
        : current.time;
    if (!TIME_RE.test(time)) {
      res.status(400).json({error: 'Horário inválido (use HH:MM).'});
      return;
    }

    const treatmentId =
      body.treatmentId !== undefined && typeof body.treatmentId === 'string'
        ? body.treatmentId.trim().slice(0, 80) || current.treatmentId
        : current.treatmentId;
    const treatmentName =
      body.treatmentName !== undefined && typeof body.treatmentName === 'string'
        ? body.treatmentName.trim().slice(0, 240) || current.treatmentName
        : current.treatmentName;
    const servicePrice =
      body.servicePrice !== undefined && typeof body.servicePrice === 'string'
        ? body.servicePrice.trim().slice(0, 80) || 'Sob consulta'
        : current.servicePrice || 'Sob consulta';
    const serviceDuration =
      body.serviceDuration !== undefined && typeof body.serviceDuration === 'string'
        ? body.serviceDuration.trim().slice(0, 80) || 'Sob avaliação'
        : current.serviceDuration || 'Sob avaliação';
    const notes =
      body.notes !== undefined && typeof body.notes === 'string'
        ? body.notes.trim().slice(0, 600)
        : current.notes;

    // Prevent overlapping double-booking when changing date/time, duration, or reactivating a cancelled booking.
    const slotChangedOrReactivated =
      date !== current.date ||
      time !== current.time ||
      serviceDuration !== (current.serviceDuration || 'Sob avaliação') ||
      (current.status === 'cancelled' && nextStatus !== 'cancelled');
    if (nextStatus !== 'cancelled' && slotChangedOrReactivated) {
      const candidateStart = timeToMinutes(time);
      const candidateDuration =
        parseDurationLabelToMinutes(serviceDuration) ||
        getBookingDurationMinutes(current);
      const candidateEnd = candidateStart + candidateDuration;
      const hasConflict = store.bookings.some((b) => {
        if (b.id === id || b.status === 'cancelled' || b.date !== date) return false;
        const existingStart = timeToMinutes(b.time);
        if (existingStart < 0 || candidateStart < 0) return b.time === time;
        const existingEnd = existingStart + getBookingDurationMinutes(b);
        return doesIntervalOverlap(candidateStart, candidateEnd, existingStart, existingEnd);
      });
      if (hasConflict) {
        res.status(409).json({
          error:
            'Já existe outro agendamento ativo nesse período considerando a duração dos serviços.',
        });
        return;
      }
    }

    const updated = [...store.bookings];
    updated[idx] = {
      ...current,
      fullName,
      email,
      phone,
      date,
      time,
      treatmentId,
      treatmentName,
      servicePrice,
      serviceDuration,
      notes,
      status: nextStatus,
    };

    persistStore({
      ...store,
      bookings: updated,
    });

    res.json({
      ok: true,
      booking: updated[idx],
      previousDate,
      reservedSlots: getReservedSlotsMap(),
      reservedRanges: getReservedRangesMap(),
    });
  });

  // Admin: delete booking
  app.delete('/api/admin/bookings/:id', requireAdminAuth, (req, res) => {
    const id = req.params.id;
    const target = store.bookings.find((b) => b.id === id);
    if (!target) {
      res.status(404).json({error: 'Agendamento não encontrado.'});
      return;
    }

    const nextBookings = store.bookings.filter((b) => b.id !== id);
    persistStore({
      ...store,
      bookings: nextBookings,
    });

    res.json({
      ok: true,
      deletedDate: target.date,
      reservedSlots: getReservedSlotsMap(),
      reservedRanges: getReservedRangesMap(),
    });
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({error: 'Endpoint não encontrado.'});
  });

  if (IS_PROD) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
