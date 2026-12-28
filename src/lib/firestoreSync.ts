import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {db} from './firebase';
import {
  DEFAULT_AVALIACAO_SERVICE,
  DEFAULT_DEPILACAO_LASER_SERVICE,
  DEFAULT_SERVICES,
  createDefaultAgenda,
  doesIntervalOverlap,
  formatDurationLabel,
  getClosingMinutesForDate,
  getSlotsForDate,
  parseDurationLabelToMinutes,
  summarizeSelectedServices,
  timeToMinutes,
  type AgendaConfig,
  type BookingRecord,
  type BookingServiceSummary,
  type BookingStatus,
  type ManagedService,
  type PublicAgendaPayload,
  type ReservedRange,
} from '../types/agenda';

export class FirestoreConflictError extends Error {
  status: number;

  constructor(message: string, status = 409) {
    super(message);
    this.name = 'FirestoreConflictError';
    this.status = status;
  }
}

function getBookingDurationMinutes(
  booking: Pick<BookingRecord, 'selectedServices' | 'serviceDuration'>,
): number {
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

function getConfiguredSlotsForDate(agenda: AgendaConfig, isoDate: string): string[] {
  const override = agenda.dateOverrides[isoDate];
  if (override) {
    if (override.closed) return [];
    const blocked = new Set(override.blockedSlots || []);
    return override.slots.filter((s) => !blocked.has(s));
  }
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return [];
  const weekdayKey = String(new Date(parts[0], parts[1] - 1, parts[2]).getDay());
  const dayCfg = agenda.weeklySchedule[weekdayKey];
  if (!dayCfg || !dayCfg.enabled) return [];
  return dayCfg.slots;
}

export function computeReservedStateFromBookings(
  bookings: BookingRecord[],
  agenda: AgendaConfig,
): {
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
} {
  const rangesMap: Record<string, ReservedRange[]> = {};
  for (const b of bookings) {
    if (b.status === 'cancelled') continue;
    const startMinutes = timeToMinutes(b.time);
    if (startMinutes < 0) continue;
    const durationMinutes = getBookingDurationMinutes(b);
    if (!rangesMap[b.date]) rangesMap[b.date] = [];
    rangesMap[b.date].push({
      startMinutes,
      endMinutes: startMinutes + durationMinutes,
      time: b.time,
      durationMinutes,
    });
  }

  const reservedSlots: Record<string, string[]> = {};
  for (const [date, ranges] of Object.entries(rangesMap)) {
    ranges.sort((a, b) => a.startMinutes - b.startMinutes);
    const configured = getConfiguredSlotsForDate(agenda, date);
    const slotSet = new Set<string>();
    for (const r of ranges) {
      slotSet.add(r.time);
      for (const s of configured) {
        const start = timeToMinutes(s);
        if (start >= r.startMinutes && start < r.endMinutes) {
          slotSet.add(s);
        }
      }
    }
    reservedSlots[date] = Array.from(slotSet).sort((a, b) => a.localeCompare(b));
  }

  return {reservedSlots, reservedRanges: rangesMap};
}

function serializeBookingForFirestore(record: BookingRecord): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: record.id,
    fullName: record.fullName.slice(0, 120),
    email: record.email.slice(0, 160),
    phone: (record.phone || '').slice(0, 40),
    date: record.date,
    time: record.time,
    treatmentId: record.treatmentId.slice(0, 80),
    treatmentName: record.treatmentName.slice(0, 240),
    servicePrice: (record.servicePrice || 'Sob consulta').slice(0, 80),
    serviceDuration: (record.serviceDuration || 'Sob avaliação').slice(0, 80),
    notes: (record.notes || '').slice(0, 600),
    status: record.status,
    createdAt: record.createdAt,
  };
  if (Array.isArray(record.treatmentIds) && record.treatmentIds.length > 0) {
    payload.treatmentIds = record.treatmentIds.slice(0, 20);
  }
  if (Array.isArray(record.selectedServices) && record.selectedServices.length > 0) {
    payload.selectedServices = record.selectedServices.map((s) => ({
      id: s.id,
      name: s.name,
      priceLabel: s.priceLabel || 'Sob consulta',
      durationMinutes: Number(s.durationMinutes) || 0,
      durationLabel: s.durationLabel || 'Sob avaliação',
    }));
  }
  return payload;
}

function sanitizeServiceForFirestore(service: ManagedService): Record<string, unknown> {
  const clean: Record<string, unknown> = {
    id: service.id,
    name: service.name,
    category: service.category === 'Corporal' ? 'Corporal' : 'Facial',
    priceLabel: service.priceLabel || 'Sob consulta',
    durationMinutes: Number.isFinite(service.durationMinutes) ? service.durationMinutes : 0,
    durationLabel: service.durationLabel || 'Sob avaliação',
    notes: service.notes || '',
    active: Boolean(service.active),
  };
  if (typeof service.description === 'string' && service.description.trim()) {
    clean.description = service.description.trim();
  }
  if (typeof service.imageUrl === 'string' && service.imageUrl.trim()) {
    clean.imageUrl = service.imageUrl.trim();
  }
  return clean;
}

async function syncReservedDate(
  date: string,
  slotsForDate: string[],
  rangesForDate?: ReservedRange[],
): Promise<void> {
  if (!date) return;
  if (slotsForDate.length > 0 || (rangesForDate && rangesForDate.length > 0)) {
    const payload: Record<string, unknown> = {
      slots: slotsForDate,
      updatedAt: new Date().toISOString(),
    };
    if (rangesForDate) {
      payload.ranges = rangesForDate;
    }
    await setDoc(doc(db, 'reserved', date), payload);
  } else {
    await deleteDoc(doc(db, 'reserved', date));
  }
}

async function readBookingsList(): Promise<BookingRecord[]> {
  const snap = await getDocs(query(collection(db, 'bookings'), limit(500)));
  const items: BookingRecord[] = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data() as Partial<BookingRecord>;
    if (data && typeof data.date === 'string' && typeof data.time === 'string') {
      items.push({
        id: data.id || docSnap.id,
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        date: data.date,
        time: data.time,
        treatmentId: data.treatmentId || 'avaliacao',
        treatmentIds: Array.isArray(data.treatmentIds) ? data.treatmentIds : undefined,
        treatmentName: data.treatmentName || 'Tratamento',
        selectedServices: Array.isArray(data.selectedServices) ? data.selectedServices : undefined,
        servicePrice: data.servicePrice || 'Sob consulta',
        serviceDuration: data.serviceDuration || 'Sob avaliação',
        notes: data.notes || '',
        status:
          data.status === 'confirmed' || data.status === 'cancelled' ? data.status : 'pending',
        createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
      });
    }
  });
  return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

async function recomputeAndSyncDates(
  dates: string[],
  agenda: AgendaConfig,
): Promise<{
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
}> {
  const bookings = await readBookingsList();
  const state = computeReservedStateFromBookings(bookings, agenda);
  const uniqueDates = Array.from(new Set(dates.filter(Boolean)));
  await Promise.all(
    uniqueDates.map((d) =>
      syncReservedDate(d, state.reservedSlots[d] || [], state.reservedRanges[d] || []),
    ),
  );
  return state;
}

async function readAgendaConfigOrDefault(): Promise<AgendaConfig> {
  const agendaSnap = await getDoc(doc(db, 'settings', 'agenda'));
  if (agendaSnap.exists()) {
    const data = agendaSnap.data() as Partial<AgendaConfig>;
    if (data.weeklySchedule && typeof data.weeklySchedule === 'object') {
      return {
        weeklySchedule: data.weeklySchedule,
        dateOverrides: data.dateOverrides || {},
        whatsappPhone: typeof data.whatsappPhone === 'string' ? data.whatsappPhone : '',
        whatsappFooterMessage:
          typeof data.whatsappFooterMessage === 'string' ? data.whatsappFooterMessage : '',
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
      };
    }
  }
  return createDefaultAgenda();
}

export async function readPublicAgendaFromFirestore(): Promise<Partial<PublicAgendaPayload> | null> {
  try {
    const [agendaSnap, servicesSnap, reservedSnap] = await Promise.all([
      getDoc(doc(db, 'settings', 'agenda')),
      getDoc(doc(db, 'settings', 'services')),
      getDocs(query(collection(db, 'reserved'), limit(180))),
    ]);

    const result: Partial<PublicAgendaPayload> = {};
    let hasAny = false;

    if (agendaSnap.exists()) {
      const data = agendaSnap.data() as Partial<AgendaConfig>;
      if (data.weeklySchedule && typeof data.weeklySchedule === 'object') {
        result.weeklySchedule = data.weeklySchedule;
        result.dateOverrides = data.dateOverrides || {};
        if (typeof data.whatsappPhone === 'string') {
          result.whatsappPhone = data.whatsappPhone;
        }
        if (typeof data.whatsappFooterMessage === 'string') {
          result.whatsappFooterMessage = data.whatsappFooterMessage;
        }
        result.updatedAt =
          typeof data.updatedAt === 'string'
            ? data.updatedAt
            : new Date().toISOString();
        hasAny = true;
      }
    }

    if (servicesSnap.exists()) {
      const data = servicesSnap.data() as {services?: ManagedService[]; updatedAt?: unknown};
      if (Array.isArray(data.services)) {
        const withAvaliacao = data.services.some((s) => s.id === 'avaliacao')
          ? data.services
          : [{...DEFAULT_AVALIACAO_SERVICE}, ...data.services];
        const withLaser = withAvaliacao.some((s) => s.id === 'depilacao-laser')
          ? withAvaliacao
          : [...withAvaliacao, {...DEFAULT_DEPILACAO_LASER_SERVICE}];
        result.services = withLaser.filter((s) => s.active);
        if (typeof data.updatedAt === 'string') {
          result.servicesUpdatedAt = data.updatedAt;
        }
        hasAny = true;
      }
    }

    const reservedSlots: Record<string, string[]> = {};
    const reservedRanges: Record<string, ReservedRange[]> = {};
    reservedSnap.forEach((docSnap) => {
      const data = docSnap.data() as {slots?: unknown; ranges?: unknown};
      if (Array.isArray(data.slots)) {
        const clean = data.slots.filter((s): s is string => typeof s === 'string');
        if (clean.length > 0) {
          reservedSlots[docSnap.id] = clean.sort((a, b) => a.localeCompare(b));
        }
      }
      if (Array.isArray(data.ranges)) {
        const cleanRanges = data.ranges.filter(
          (r): r is ReservedRange =>
            Boolean(r) &&
            typeof r === 'object' &&
            typeof (r as ReservedRange).startMinutes === 'number' &&
            typeof (r as ReservedRange).endMinutes === 'number' &&
            typeof (r as ReservedRange).time === 'string',
        );
        if (cleanRanges.length > 0) {
          reservedRanges[docSnap.id] = cleanRanges.sort((a, b) => a.startMinutes - b.startMinutes);
        }
      }
    });
    if (Object.keys(reservedSlots).length > 0) {
      result.reservedSlots = reservedSlots;
      hasAny = true;
    }
    if (Object.keys(reservedRanges).length > 0) {
      result.reservedRanges = reservedRanges;
      hasAny = true;
    }

    return hasAny ? result : null;
  } catch {
    return null;
  }
}

export async function readFullAgendaStateFromFirestore(): Promise<{
  agenda: AgendaConfig;
  services: ManagedService[];
  bookings: BookingRecord[];
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
}> {
  const [agendaSnap, servicesSnap, bookings] = await Promise.all([
    getDoc(doc(db, 'settings', 'agenda')),
    getDoc(doc(db, 'settings', 'services')),
    readBookingsList(),
  ]);

  let agenda = createDefaultAgenda();
  if (agendaSnap.exists()) {
    const data = agendaSnap.data() as Partial<AgendaConfig>;
    if (data.weeklySchedule && typeof data.weeklySchedule === 'object') {
      agenda = {
        weeklySchedule: data.weeklySchedule,
        dateOverrides: data.dateOverrides || {},
        whatsappPhone: typeof data.whatsappPhone === 'string' ? data.whatsappPhone : '',
        whatsappFooterMessage:
          typeof data.whatsappFooterMessage === 'string' ? data.whatsappFooterMessage : '',
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
      };
    }
  }

  let services: ManagedService[] = DEFAULT_SERVICES.map((s) => ({...s}));
  if (servicesSnap.exists()) {
    const data = servicesSnap.data() as {services?: ManagedService[]};
    if (Array.isArray(data.services) && data.services.length > 0) {
      const withAvaliacao = data.services.some((s) => s.id === 'avaliacao')
        ? data.services
        : [{...DEFAULT_AVALIACAO_SERVICE}, ...data.services];
      services = withAvaliacao.some((s) => s.id === 'depilacao-laser')
        ? withAvaliacao
        : [...withAvaliacao, {...DEFAULT_DEPILACAO_LASER_SERVICE}];
    }
  }

  const {reservedSlots, reservedRanges} = computeReservedStateFromBookings(bookings, agenda);
  return {agenda, services, bookings, reservedSlots, reservedRanges};
}

export async function createBookingDirectlyInFirestore(payload: {
  fullName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  treatmentId: string;
  treatmentIds?: string[];
  treatmentName: string;
  notes: string;
}): Promise<{
  ok: boolean;
  id: string;
  booking: BookingRecord;
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
}> {
  const [agenda, servicesSnap, sameDaySnap] = await Promise.all([
    readAgendaConfigOrDefault(),
    getDoc(doc(db, 'settings', 'services')),
    getDocs(query(collection(db, 'bookings'), where('date', '==', payload.date))),
  ]);

  let allServices: ManagedService[] = DEFAULT_SERVICES;
  if (servicesSnap.exists()) {
    const data = servicesSnap.data() as {services?: ManagedService[]};
    if (Array.isArray(data.services) && data.services.length > 0) {
      allServices = data.services;
    }
  }

  const requestedIds =
    payload.treatmentIds && payload.treatmentIds.length > 0
      ? payload.treatmentIds
      : payload.treatmentId
        ? [payload.treatmentId]
        : ['avaliacao'];

  const resolvedServices: BookingServiceSummary[] = [];
  for (const rid of requestedIds) {
    const matched = allServices.find((s) => s.id === rid && s.active);
    if (matched) {
      resolvedServices.push({
        id: matched.id,
        name: matched.name,
        priceLabel: matched.priceLabel || 'Sob consulta',
        durationMinutes: Number(matched.durationMinutes) || 0,
        durationLabel:
          matched.durationLabel || formatDurationLabel(Number(matched.durationMinutes) || 0),
      });
      continue;
    }
    if (rid === 'avaliacao' && !allServices.some((s) => s.id === 'avaliacao')) {
      resolvedServices.push({
        id: 'avaliacao',
        name: DEFAULT_AVALIACAO_SERVICE.name,
        priceLabel: DEFAULT_AVALIACAO_SERVICE.priceLabel,
        durationMinutes: DEFAULT_AVALIACAO_SERVICE.durationMinutes,
        durationLabel: DEFAULT_AVALIACAO_SERVICE.durationLabel,
      });
    }
  }

  const summary = summarizeSelectedServices(resolvedServices);
  const effectiveDuration = summary.totalMinutes > 0 ? summary.totalMinutes : 60;

  const sameDayBookings: BookingRecord[] = [];
  sameDaySnap.forEach((docSnap) => {
    const data = docSnap.data() as Partial<BookingRecord>;
    if (data && data.status !== 'cancelled' && typeof data.time === 'string') {
      sameDayBookings.push({
        id: data.id || docSnap.id,
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        date: data.date || payload.date,
        time: data.time,
        treatmentId: data.treatmentId || 'avaliacao',
        treatmentName: data.treatmentName || '',
        selectedServices: Array.isArray(data.selectedServices) ? data.selectedServices : undefined,
        serviceDuration: data.serviceDuration || 'Sob avaliação',
        notes: data.notes || '',
        status: data.status === 'confirmed' ? 'confirmed' : 'pending',
        createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
      });
    }
  });

  const dayState = computeReservedStateFromBookings(sameDayBookings, agenda);
  const closingMinutes = getClosingMinutesForDate(agenda, payload.date);
  const candidateStart = timeToMinutes(payload.time);
  if (
    summary.totalMinutes > 0 &&
    closingMinutes >= 0 &&
    (candidateStart < 0 || candidateStart + summary.totalMinutes > closingMinutes)
  ) {
    throw new FirestoreConflictError(
      'Os serviços escolhidos ultrapassam o horário final de atendimento deste dia. Escolha um horário mais cedo ou outra data.',
      409,
    );
  }

  const slotInfo = getSlotsForDate(
    agenda,
    payload.date,
    dayState.reservedSlots[payload.date] || [],
    dayState.reservedRanges[payload.date] || [],
    summary.totalMinutes,
  );
  const hasOverlapConflict = (dayState.reservedRanges[payload.date] || []).some(
    (range) =>
      candidateStart >= 0 &&
      candidateStart < range.endMinutes &&
      range.startMinutes < candidateStart + effectiveDuration,
  );

  if (!slotInfo.slots.includes(payload.time) || hasOverlapConflict) {
    throw new FirestoreConflictError(
      'Este horário conflita com outro agendamento já reservado considerando a duração total dos serviços escolhidos. Escolha outro horário.',
      409,
    );
  }

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `bk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const record: BookingRecord = {
    id,
    fullName: payload.fullName.trim().slice(0, 120),
    email: payload.email.trim().slice(0, 160),
    phone: (payload.phone || '').trim().slice(0, 40),
    date: payload.date,
    time: payload.time,
    treatmentId: requestedIds[0],
    treatmentIds: requestedIds,
    treatmentName:
      resolvedServices.length > 0
        ? resolvedServices.map((s) => s.name).join(' + ').slice(0, 240)
        : payload.treatmentName || 'Tratamento',
    selectedServices: resolvedServices.length > 0 ? resolvedServices : undefined,
    servicePrice: summary.priceLabel,
    serviceDuration: summary.durationLabel,
    notes: (payload.notes || '').trim().slice(0, 600),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(db, 'bookings', record.id), serializeBookingForFirestore(record));
  const updatedState = await recomputeAndSyncDates([record.date], agenda);

  return {
    ok: true,
    id: record.id,
    booking: record,
    reservedSlots: updatedState.reservedSlots,
    reservedRanges: updatedState.reservedRanges,
  };
}

export async function updateBookingStatusInFirestore(
  id: string,
  status: BookingStatus,
): Promise<{
  ok: boolean;
  booking: BookingRecord;
  previousDate?: string;
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
}> {
  const [agenda, bookingSnap] = await Promise.all([
    readAgendaConfigOrDefault(),
    getDoc(doc(db, 'bookings', id)),
  ]);
  if (!bookingSnap.exists()) {
    throw new FirestoreConflictError('Agendamento não encontrado.', 404);
  }
  const current = bookingSnap.data() as BookingRecord;
  if (current.status === 'cancelled' && status !== 'cancelled') {
    const allBookings = await readBookingsList();
    const candidateStart = timeToMinutes(current.time);
    const candidateEnd = candidateStart + getBookingDurationMinutes(current);
    const conflict = allBookings.some((b) => {
      if (b.id === id || b.status === 'cancelled' || b.date !== current.date) return false;
      const existingStart = timeToMinutes(b.time);
      if (existingStart < 0 || candidateStart < 0) return b.time === current.time;
      return doesIntervalOverlap(
        candidateStart,
        candidateEnd,
        existingStart,
        existingStart + getBookingDurationMinutes(b),
      );
    });
    if (conflict) {
      throw new FirestoreConflictError(
        'Já existe outro agendamento ativo nesse período considerando a duração dos serviços.',
        409,
      );
    }
  }

  await updateDoc(doc(db, 'bookings', id), {status});
  const nextBooking: BookingRecord = {...current, id, status};
  const updatedState = await recomputeAndSyncDates([current.date], agenda);
  return {
    ok: true,
    booking: nextBooking,
    previousDate: current.date,
    reservedSlots: updatedState.reservedSlots,
    reservedRanges: updatedState.reservedRanges,
  };
}

export async function updateBookingDetailsInFirestore(
  id: string,
  payload: {
    fullName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    treatmentId: string;
    treatmentName: string;
    servicePrice: string;
    serviceDuration: string;
    notes: string;
    status: BookingStatus;
  },
): Promise<{
  ok: boolean;
  booking: BookingRecord;
  previousDate: string;
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
}> {
  const [agenda, bookingSnap, allBookings] = await Promise.all([
    readAgendaConfigOrDefault(),
    getDoc(doc(db, 'bookings', id)),
    readBookingsList(),
  ]);
  if (!bookingSnap.exists()) {
    throw new FirestoreConflictError('Agendamento não encontrado.', 404);
  }
  const current = bookingSnap.data() as BookingRecord;
  const previousDate = current.date;

  if (payload.status !== 'cancelled') {
    const candidateStart = timeToMinutes(payload.time);
    const candidateDuration =
      parseDurationLabelToMinutes(payload.serviceDuration) || getBookingDurationMinutes(current);
    const candidateEnd = candidateStart + candidateDuration;
    const conflict = allBookings.some((b) => {
      if (b.id === id || b.status === 'cancelled' || b.date !== payload.date) return false;
      const existingStart = timeToMinutes(b.time);
      if (existingStart < 0 || candidateStart < 0) return b.time === payload.time;
      return doesIntervalOverlap(
        candidateStart,
        candidateEnd,
        existingStart,
        existingStart + getBookingDurationMinutes(b),
      );
    });
    if (conflict) {
      throw new FirestoreConflictError(
        'Já existe outro agendamento ativo nesse período considerando a duração dos serviços.',
        409,
      );
    }
  }

  const nextBooking: BookingRecord = {
    ...current,
    id,
    fullName: payload.fullName.trim().slice(0, 120),
    email: payload.email.trim().slice(0, 160),
    phone: payload.phone.trim().slice(0, 40),
    date: payload.date,
    time: payload.time,
    treatmentId: payload.treatmentId || current.treatmentId,
    treatmentName: payload.treatmentName || current.treatmentName,
    servicePrice: payload.servicePrice || 'Sob consulta',
    serviceDuration: payload.serviceDuration || 'Sob avaliação',
    notes: payload.notes.trim().slice(0, 600),
    status: payload.status,
  };

  await setDoc(doc(db, 'bookings', id), serializeBookingForFirestore(nextBooking));
  const updatedState = await recomputeAndSyncDates([nextBooking.date, previousDate], agenda);

  return {
    ok: true,
    booking: nextBooking,
    previousDate,
    reservedSlots: updatedState.reservedSlots,
    reservedRanges: updatedState.reservedRanges,
  };
}

export async function deleteBookingInFirestore(id: string): Promise<{
  ok: boolean;
  deletedDate?: string;
  reservedSlots: Record<string, string[]>;
  reservedRanges: Record<string, ReservedRange[]>;
}> {
  const [agenda, bookingSnap] = await Promise.all([
    readAgendaConfigOrDefault(),
    getDoc(doc(db, 'bookings', id)),
  ]);
  const deletedDate = bookingSnap.exists()
    ? (bookingSnap.data() as Partial<BookingRecord>).date
    : undefined;
  await deleteDoc(doc(db, 'bookings', id));
  const updatedState = await recomputeAndSyncDates(deletedDate ? [deletedDate] : [], agenda);
  return {
    ok: true,
    deletedDate,
    reservedSlots: updatedState.reservedSlots,
    reservedRanges: updatedState.reservedRanges,
  };
}

export async function createPendingBookingInFirestore(
  record: BookingRecord,
  slotsForDate?: string[],
  rangesForDate?: ReservedRange[],
): Promise<void> {
  try {
    await setDoc(doc(db, 'bookings', record.id), serializeBookingForFirestore(record));
    if (slotsForDate && slotsForDate.length > 0) {
      await syncReservedDate(record.date, slotsForDate, rangesForDate);
    }
  } catch {
    // Firestore sync is best-effort until security rules are published.
  }
}

export async function mirrorAgendaToFirestore(agenda: AgendaConfig): Promise<boolean> {
  try {
    const payload: Record<string, unknown> = {
      weeklySchedule: agenda.weeklySchedule,
      dateOverrides: agenda.dateOverrides,
      updatedAt: agenda.updatedAt,
    };
    if (typeof agenda.whatsappPhone === 'string') {
      payload.whatsappPhone = agenda.whatsappPhone;
    }
    if (typeof agenda.whatsappFooterMessage === 'string') {
      payload.whatsappFooterMessage = agenda.whatsappFooterMessage;
    }
    await setDoc(doc(db, 'settings', 'agenda'), payload);
    return true;
  } catch {
    return false;
  }
}

export async function mirrorServicesToFirestore(
  services: ManagedService[],
  updatedAt?: string,
): Promise<boolean> {
  try {
    const cleanServices = services.map(sanitizeServiceForFirestore);
    await setDoc(doc(db, 'settings', 'services'), {
      services: cleanServices,
      updatedAt: updatedAt || new Date().toISOString(),
    });
    return true;
  } catch (err) {
    console.warn('Falha ao sincronizar serviços no Firestore:', err);
    return false;
  }
}

export async function mirrorBookingStatusToFirestore(
  id: string,
  status: BookingStatus,
  date: string,
  slotsForDate: string[],
  rangesForDate?: ReservedRange[],
): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'bookings', id), {status});
    await syncReservedDate(date, slotsForDate, rangesForDate);
    return true;
  } catch {
    return false;
  }
}

export async function mirrorBookingUpdateToFirestore(
  record: BookingRecord,
  previousDate: string,
  slotsForNewDate: string[],
  slotsForOldDate: string[],
  rangesForNewDate?: ReservedRange[],
  rangesForOldDate?: ReservedRange[],
): Promise<boolean> {
  try {
    await setDoc(doc(db, 'bookings', record.id), serializeBookingForFirestore(record));
    await syncReservedDate(record.date, slotsForNewDate, rangesForNewDate);
    if (previousDate && previousDate !== record.date) {
      await syncReservedDate(previousDate, slotsForOldDate, rangesForOldDate);
    }
    return true;
  } catch {
    return false;
  }
}

export async function mirrorDeleteBookingInFirestore(
  id: string,
  date?: string,
  slotsForDate?: string[],
  rangesForDate?: ReservedRange[],
): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'bookings', id));
    if (date && slotsForDate) {
      await syncReservedDate(date, slotsForDate, rangesForDate);
    }
    return true;
  } catch {
    return false;
  }
}

const ADMIN_CRED_DOC_REF = () => doc(db, 'settings', 'admin');
const PBKDF2_ITERATIONS = 120_000;

interface StoredAdminCredential {
  username: string;
  passwordHash: string;
  salt: string;
  iterations: number;
  algorithm: string;
  updatedAt: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as {code?: unknown}).code;
  const message = (err as {message?: unknown}).message;
  return (
    code === 'permission-denied' ||
    (typeof message === 'string' && /permission[-_ ]denied|missing or insufficient permissions/i.test(message))
  );
}

function createInMemoryFirestoreToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return `fs-${bytesToHex(bytes)}`;
}

async function derivePasswordHashHex(
  password: string,
  saltBytes: Uint8Array,
  iterations: number,
): Promise<string> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const saltCopy = new Uint8Array(saltBytes.byteLength);
  saltCopy.set(saltBytes);
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltCopy,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    256,
  );
  return bytesToHex(new Uint8Array(derived));
}

export async function readAdminAuthFromFirestore(): Promise<{
  exists: boolean;
  username: string;
  rulesBlocked: boolean;
}> {
  try {
    const snap = await getDoc(ADMIN_CRED_DOC_REF());
    if (!snap.exists()) {
      return {exists: false, username: 'anonimo', rulesBlocked: false};
    }
    const data = snap.data() as Partial<StoredAdminCredential>;
    const hasValidHash =
      typeof data.passwordHash === 'string' &&
      data.passwordHash.length >= 32 &&
      typeof data.salt === 'string' &&
      data.salt.length >= 16;
    if (!hasValidHash) {
      return {exists: false, username: 'anonimo', rulesBlocked: false};
    }
    return {
      exists: true,
      username: typeof data.username === 'string' && data.username.trim() ? data.username.trim() : 'anonimo',
      rulesBlocked: false,
    };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      return {exists: false, username: 'anonimo', rulesBlocked: true};
    }
    throw err;
  }
}

export async function setupAdminCredentialInFirestore(
  username: string,
  password: string,
): Promise<{token: string; username: string}> {
  const cleanUser = username.trim().slice(0, 48) || 'anonimo';
  if (password.length < 6) {
    throw new FirestoreConflictError('A senha deve ter pelo menos 6 caracteres.', 400);
  }

  let existingSnap;
  try {
    existingSnap = await getDoc(ADMIN_CRED_DOC_REF());
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      throw new FirestoreConflictError(
        'Atualize as regras do Firebase (bloco settings/admin) antes de definir a senha inicial.',
        403,
      );
    }
    throw err;
  }

  if (existingSnap.exists()) {
    const existing = existingSnap.data() as Partial<StoredAdminCredential>;
    if (typeof existing.passwordHash === 'string' && existing.passwordHash.length >= 32) {
      throw new FirestoreConflictError(
        'O acesso inicial já foi configurado. Faça login com sua senha.',
        409,
      );
    }
  }

  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const passwordHash = await derivePasswordHashHex(password, salt, PBKDF2_ITERATIONS);
  const payload: StoredAdminCredential = {
    username: cleanUser,
    passwordHash,
    salt: bytesToHex(salt),
    iterations: PBKDF2_ITERATIONS,
    algorithm: 'PBKDF2-SHA256',
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(ADMIN_CRED_DOC_REF(), payload);
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      throw new FirestoreConflictError(
        'Atualize as regras do Firebase (bloco settings/admin) para salvar a senha no Firestore.',
        403,
      );
    }
    throw err;
  }

  return {token: createInMemoryFirestoreToken(), username: cleanUser};
}

export async function verifyAdminLoginInFirestore(
  username: string,
  password: string,
): Promise<{token: string; username: string}> {
  let snap;
  try {
    snap = await getDoc(ADMIN_CRED_DOC_REF());
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      throw new FirestoreConflictError(
        'Atualize as regras do Firebase (bloco settings/admin) para liberar o login.',
        403,
      );
    }
    throw err;
  }

  if (!snap.exists()) {
    throw new FirestoreConflictError(
      'Nenhuma senha foi cadastrada ainda. Recarregue a página para definir o primeiro acesso.',
      404,
    );
  }

  const data = snap.data() as Partial<StoredAdminCredential>;
  const expectedUser =
    typeof data.username === 'string' && data.username.trim() ? data.username.trim() : 'anonimo';
  const expectedHashHex = typeof data.passwordHash === 'string' ? data.passwordHash : '';
  const saltHex = typeof data.salt === 'string' ? data.salt : '';
  const iterations =
    typeof data.iterations === 'number' && data.iterations >= 10_000
      ? Math.round(data.iterations)
      : PBKDF2_ITERATIONS;

  if (!expectedHashHex || !saltHex) {
    throw new FirestoreConflictError(
      'Credencial inválida no Firebase. Configure novamente o primeiro acesso.',
      404,
    );
  }

  const derivedHex = await derivePasswordHashHex(password, hexToBytes(saltHex), iterations);
  const hashOk = constantTimeEqualBytes(hexToBytes(derivedHex), hexToBytes(expectedHashHex));
  const userOk = username.trim().toLowerCase() === expectedUser.toLowerCase();

  if (!userOk || !hashOk) {
    throw new FirestoreConflictError('Usuário ou senha incorretos.', 401);
  }

  return {token: createInMemoryFirestoreToken(), username: expectedUser};
}

export async function changeAdminPasswordInFirestore(
  currentPassword: string,
  newPassword: string,
): Promise<{ok: boolean}> {
  if (newPassword.length < 6) {
    throw new FirestoreConflictError('A nova senha deve ter pelo menos 6 caracteres.', 400);
  }

  let snap;
  try {
    snap = await getDoc(ADMIN_CRED_DOC_REF());
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      throw new FirestoreConflictError(
        'Atualize as regras do Firebase (bloco settings/admin) para alterar a senha.',
        403,
      );
    }
    throw err;
  }

  if (!snap.exists()) {
    throw new FirestoreConflictError('Credencial não encontrada no Firebase.', 404);
  }

  const data = snap.data() as Partial<StoredAdminCredential>;
  const expectedUser =
    typeof data.username === 'string' && data.username.trim() ? data.username.trim() : 'anonimo';
  const expectedHashHex = typeof data.passwordHash === 'string' ? data.passwordHash : '';
  const saltHex = typeof data.salt === 'string' ? data.salt : '';
  const iterations =
    typeof data.iterations === 'number' && data.iterations >= 10_000
      ? Math.round(data.iterations)
      : PBKDF2_ITERATIONS;

  const derivedCurrentHex = await derivePasswordHashHex(
    currentPassword,
    hexToBytes(saltHex),
    iterations,
  );
  if (!constantTimeEqualBytes(hexToBytes(derivedCurrentHex), hexToBytes(expectedHashHex))) {
    throw new FirestoreConflictError('A senha atual está incorreta.', 401);
  }

  const nextSalt = new Uint8Array(16);
  crypto.getRandomValues(nextSalt);
  const nextHashHex = await derivePasswordHashHex(newPassword, nextSalt, PBKDF2_ITERATIONS);

  await setDoc(ADMIN_CRED_DOC_REF(), {
    username: expectedUser,
    passwordHash: nextHashHex,
    salt: bytesToHex(nextSalt),
    iterations: PBKDF2_ITERATIONS,
    algorithm: 'PBKDF2-SHA256',
    updatedAt: new Date().toISOString(),
  } satisfies StoredAdminCredential);

  return {ok: true};
}

