import {
  DEFAULT_SERVICES,
  createDefaultAgenda,
  type AgendaConfig,
  type BookingRecord,
  type BookingStatus,
  type ManagedService,
  type PublicAgendaPayload,
  type ReservedRange,
} from '../types/agenda';
import {
  FirestoreConflictError,
  changeAdminPasswordInFirestore,
  createBookingDirectlyInFirestore,
  createPendingBookingInFirestore,
  deleteBookingInFirestore,
  mirrorAgendaToFirestore,
  mirrorBookingStatusToFirestore,
  mirrorBookingUpdateToFirestore,
  mirrorDeleteBookingInFirestore,
  mirrorServicesToFirestore,
  readAdminAuthFromFirestore,
  readFullAgendaStateFromFirestore,
  readPublicAgendaFromFirestore,
  setupAdminCredentialInFirestore,
  updateBookingDetailsInFirestore,
  updateBookingStatusInFirestore,
  verifyAdminLoginInFirestore,
} from './firestoreSync';

export interface AdminStatusResponse {
  setupRequired: boolean;
  envOverrideActive: boolean;
  envConfigured?: boolean;
  username: string;
  rulesBlocked?: boolean;
  authMode?: 'server' | 'firestore';
}

export interface AdminAuthResponse {
  token: string;
  username: string;
}

export interface AdminAgendaResponse {
  agenda: AgendaConfig;
  services: ManagedService[];
  bookings: BookingRecord[];
  reservedSlots: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
}

export class ApiError extends Error {
  status: number;
  unavailable: boolean;

  constructor(message: string, status: number, unavailable = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.unavailable = unavailable;
  }
}

let activeAuthMode: 'server' | 'firestore' = 'server';

function isFirestoreSessionToken(token?: string | null): boolean {
  return Boolean(token && token.startsWith('fs-'));
}

function isUnavailableApiError(err: unknown): boolean {
  if (err instanceof ApiError) {
    return err.unavailable || err.status === 404 || err.status === 405;
  }
  return err instanceof TypeError;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError('Servidor indisponível.', 503, true);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError('Endpoint indisponível neste ambiente.', res.status || 404, true);
  }

  const data = (await res.json().catch(() => ({}))) as {error?: string} & T;
  if (!res.ok) {
    throw new ApiError(
      data.error || 'Não foi possível comunicar com o servidor.',
      res.status,
      res.status === 404 || res.status === 405,
    );
  }
  return data;
}

export async function fetchPublicAgenda(): Promise<PublicAgendaPayload> {
  const [apiResult, fsResult] = await Promise.allSettled([
    requestJson<PublicAgendaPayload>('/api/agenda', {cache: 'no-store'}),
    readPublicAgendaFromFirestore(),
  ]);

  const apiData = apiResult.status === 'fulfilled' ? apiResult.value : null;
  const fsData = fsResult.status === 'fulfilled' ? fsResult.value : null;

  if (!apiData && fsData) {
    const fallback = createDefaultAgenda();
    return {
      weeklySchedule: fsData.weeklySchedule || fallback.weeklySchedule,
      dateOverrides: fsData.dateOverrides || {},
      whatsappPhone: fsData.whatsappPhone || '',
      whatsappFooterMessage: fsData.whatsappFooterMessage || '',
      updatedAt: fsData.updatedAt || fallback.updatedAt,
      reservedSlots: fsData.reservedSlots || {},
      reservedRanges: fsData.reservedRanges || {},
      services:
        fsData.services && fsData.services.length > 0
          ? fsData.services
          : DEFAULT_SERVICES.filter((s) => s.active),
      servicesUpdatedAt: fsData.servicesUpdatedAt,
    };
  }

  if (!apiData) {
    const fallback = createDefaultAgenda();
    return {
      ...fallback,
      reservedSlots: {},
      reservedRanges: {},
      services: DEFAULT_SERVICES.filter((s) => s.active),
    };
  }

  if (!fsData) {
    return apiData;
  }

  const apiTime = Date.parse(apiData.updatedAt || '') || 0;
  const fsTime = Date.parse(fsData.updatedAt || '') || 0;
  const preferFsAgenda = Boolean(fsData.weeklySchedule && fsTime > apiTime);

  const apiSvcTime = Date.parse(apiData.servicesUpdatedAt || '') || 0;
  const fsSvcTime = Date.parse(fsData.servicesUpdatedAt || '') || 0;
  const preferFsServices = Boolean(
    fsData.services && fsData.services.length > 0 && fsSvcTime > apiSvcTime,
  );

  return {
    weeklySchedule: preferFsAgenda
      ? fsData.weeklySchedule!
      : apiData.weeklySchedule,
    dateOverrides: preferFsAgenda
      ? fsData.dateOverrides || {}
      : apiData.dateOverrides,
    whatsappPhone: preferFsAgenda
      ? fsData.whatsappPhone ?? apiData.whatsappPhone ?? ''
      : apiData.whatsappPhone ?? fsData.whatsappPhone ?? '',
    whatsappFooterMessage: preferFsAgenda
      ? fsData.whatsappFooterMessage ?? apiData.whatsappFooterMessage ?? ''
      : apiData.whatsappFooterMessage ?? fsData.whatsappFooterMessage ?? '',
    updatedAt: preferFsAgenda ? fsData.updatedAt || apiData.updatedAt : apiData.updatedAt,
    // Prefer Express reserved state when backend is active; fallback to Firestore on static hosts.
    reservedSlots: apiData.reservedSlots || fsData.reservedSlots || {},
    reservedRanges: apiData.reservedRanges || fsData.reservedRanges || {},
    services: preferFsServices ? fsData.services! : apiData.services,
    servicesUpdatedAt: preferFsServices
      ? fsData.servicesUpdatedAt
      : apiData.servicesUpdatedAt,
  };
}

export interface CreateBookingPayload {
  fullName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  treatmentId: string;
  treatmentIds?: string[];
  treatmentName: string;
  notes: string;
}

export async function submitBooking(
  payload: CreateBookingPayload,
): Promise<{
  ok: boolean;
  id: string;
  booking?: BookingRecord;
  reservedSlots?: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
}> {
  try {
    const res = await requestJson<{
      ok: boolean;
      id: string;
      booking?: BookingRecord;
      reservedSlots?: Record<string, string[]>;
      reservedRanges?: Record<string, ReservedRange[]>;
    }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.booking) {
      void createPendingBookingInFirestore(
        res.booking,
        res.reservedSlots?.[res.booking.date],
        res.reservedRanges?.[res.booking.date],
      );
    }
    return res;
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    try {
      return await createBookingDirectlyInFirestore(payload);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error
          ? fsErr.message
          : 'Não foi possível registrar o agendamento.',
        500,
      );
    }
  }
}

export async function fetchAdminStatus(): Promise<AdminStatusResponse> {
  try {
    const serverStatus = await requestJson<AdminStatusResponse>('/api/admin/status', {
      cache: 'no-store',
    });
    if (serverStatus.envOverrideActive && !serverStatus.envConfigured) {
      const fsAuth = await readAdminAuthFromFirestore();
      activeAuthMode = 'firestore';
      return {
        setupRequired: !fsAuth.exists,
        envOverrideActive: false,
        envConfigured: false,
        username: fsAuth.username,
        rulesBlocked: fsAuth.rulesBlocked,
        authMode: 'firestore',
      };
    }
    activeAuthMode = 'server';
    return {...serverStatus, authMode: 'server'};
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    const fsAuth = await readAdminAuthFromFirestore();
    activeAuthMode = 'firestore';
    return {
      setupRequired: !fsAuth.exists,
      envOverrideActive: false,
      envConfigured: false,
      username: fsAuth.username,
      rulesBlocked: fsAuth.rulesBlocked,
      authMode: 'firestore',
    };
  }
}

export async function setupAdminPassword(
  username: string,
  password: string,
  confirmPassword: string,
): Promise<AdminAuthResponse> {
  if (password !== confirmPassword) {
    throw new ApiError('As senhas não coincidem.', 400);
  }
  if (activeAuthMode === 'firestore') {
    try {
      return await setupAdminCredentialInFirestore(username, password);
    } catch (err) {
      if (err instanceof FirestoreConflictError) {
        throw new ApiError(err.message, err.status);
      }
      throw new ApiError(
        err instanceof Error ? err.message : 'Não foi possível criar o acesso.',
        500,
      );
    }
  }
  try {
    return await requestJson<AdminAuthResponse>('/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({username, password, confirmPassword}),
    });
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    try {
      activeAuthMode = 'firestore';
      return await setupAdminCredentialInFirestore(username, password);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error ? fsErr.message : 'Não foi possível criar o acesso.',
        500,
      );
    }
  }
}

export async function loginAdmin(
  username: string,
  password: string,
): Promise<AdminAuthResponse> {
  if (activeAuthMode === 'firestore') {
    try {
      return await verifyAdminLoginInFirestore(username, password);
    } catch (err) {
      if (err instanceof FirestoreConflictError) {
        throw new ApiError(err.message, err.status);
      }
      throw new ApiError(
        err instanceof Error ? err.message : 'Credenciais inválidas.',
        500,
      );
    }
  }
  try {
    return await requestJson<AdminAuthResponse>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({username, password}),
    });
  } catch (err) {
    if (!isUnavailableApiError(err) && !(err instanceof ApiError && err.status === 503)) {
      throw err;
    }
    try {
      activeAuthMode = 'firestore';
      return await verifyAdminLoginInFirestore(username, password);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error ? fsErr.message : 'Credenciais inválidas.',
        500,
      );
    }
  }
}

export async function logoutAdmin(token: string): Promise<{ok: boolean}> {
  if (isFirestoreSessionToken(token)) {
    return {ok: true};
  }
  try {
    return await requestJson<{ok: boolean}>(
      '/api/admin/logout',
      {method: 'POST'},
      token,
    );
  } catch {
    return {ok: true};
  }
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): Promise<{ok: boolean}> {
  if (newPassword !== confirmPassword) {
    throw new ApiError('As senhas não coincidem.', 400);
  }
  if (isFirestoreSessionToken(token)) {
    try {
      return await changeAdminPasswordInFirestore(currentPassword, newPassword);
    } catch (err) {
      if (err instanceof FirestoreConflictError) {
        throw new ApiError(err.message, err.status);
      }
      throw new ApiError(
        err instanceof Error ? err.message : 'Não foi possível alterar a senha.',
        500,
      );
    }
  }
  return requestJson<{ok: boolean}>(
    '/api/admin/change-password',
    {
      method: 'POST',
      body: JSON.stringify({currentPassword, newPassword, confirmPassword}),
    },
    token,
  );
}

export async function fetchAdminAgenda(token: string): Promise<AdminAgendaResponse> {
  if (isFirestoreSessionToken(token)) {
    return await readFullAgendaStateFromFirestore();
  }
  try {
    return await requestJson<AdminAgendaResponse>(
      '/api/admin/agenda',
      {cache: 'no-store'},
      token,
    );
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    return await readFullAgendaStateFromFirestore();
  }
}

export async function saveAdminAgenda(
  token: string,
  agenda: Pick<
    AgendaConfig,
    'weeklySchedule' | 'dateOverrides' | 'whatsappPhone' | 'whatsappFooterMessage'
  >,
): Promise<{
  ok: boolean;
  agenda: AgendaConfig;
  reservedSlots: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
  firestoreSynced: boolean;
}> {
  const notifyUpdated = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('studio-agenda-updated'));
    }
  };
  if (isFirestoreSessionToken(token)) {
    const nextAgenda: AgendaConfig = {
      weeklySchedule: agenda.weeklySchedule,
      dateOverrides: agenda.dateOverrides,
      whatsappPhone: (agenda.whatsappPhone || '').trim().slice(0, 40),
      whatsappFooterMessage: agenda.whatsappFooterMessage || '',
      updatedAt: new Date().toISOString(),
    };
    const firestoreSynced = await mirrorAgendaToFirestore(nextAgenda);
    if (!firestoreSynced) {
      throw new ApiError('Não foi possível salvar a agenda no Firebase.', 500);
    }
    notifyUpdated();
    const full = await readFullAgendaStateFromFirestore();
    return {
      ok: true,
      agenda: nextAgenda,
      reservedSlots: full.reservedSlots,
      reservedRanges: full.reservedRanges,
      firestoreSynced: true,
    };
  }
  try {
    const res = await requestJson<{
      ok: boolean;
      agenda: AgendaConfig;
      reservedSlots: Record<string, string[]>;
      reservedRanges?: Record<string, ReservedRange[]>;
    }>(
      '/api/admin/agenda',
      {
        method: 'PUT',
        body: JSON.stringify(agenda),
      },
      token,
    );
    const firestoreSynced = await mirrorAgendaToFirestore(res.agenda);
    notifyUpdated();
    return {...res, firestoreSynced};
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    const nextAgenda: AgendaConfig = {
      weeklySchedule: agenda.weeklySchedule,
      dateOverrides: agenda.dateOverrides,
      whatsappPhone: (agenda.whatsappPhone || '').trim().slice(0, 40),
      whatsappFooterMessage: agenda.whatsappFooterMessage || '',
      updatedAt: new Date().toISOString(),
    };
    const firestoreSynced = await mirrorAgendaToFirestore(nextAgenda);
    if (!firestoreSynced) {
      throw new ApiError('Não foi possível salvar a agenda no Firebase.', 500);
    }
    notifyUpdated();
    const full = await readFullAgendaStateFromFirestore();
    return {
      ok: true,
      agenda: nextAgenda,
      reservedSlots: full.reservedSlots,
      reservedRanges: full.reservedRanges,
      firestoreSynced: true,
    };
  }
}

export async function saveAdminWhatsappMessage(
  token: string,
  message: string,
  phone?: string,
): Promise<{
  ok: boolean;
  agenda: AgendaConfig;
  firestoreSynced: boolean;
}> {
  const notifyUpdated = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('studio-agenda-updated'));
    }
  };
  const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 40) : undefined;
  if (isFirestoreSessionToken(token)) {
    const full = await readFullAgendaStateFromFirestore();
    const nextAgenda: AgendaConfig = {
      ...full.agenda,
      whatsappPhone: cleanPhone !== undefined ? cleanPhone : full.agenda.whatsappPhone || '',
      whatsappFooterMessage: message.trim().slice(0, 600),
      updatedAt: new Date().toISOString(),
    };
    const firestoreSynced = await mirrorAgendaToFirestore(nextAgenda);
    if (!firestoreSynced) {
      throw new ApiError('Não foi possível salvar as configurações de WhatsApp no Firebase.', 500);
    }
    notifyUpdated();
    return {ok: true, agenda: nextAgenda, firestoreSynced: true};
  }
  try {
    const res = await requestJson<{
      ok: boolean;
      agenda: AgendaConfig;
    }>(
      '/api/admin/whatsapp-message',
      {
        method: 'PUT',
        body: JSON.stringify(cleanPhone !== undefined ? {message, phone: cleanPhone} : {message}),
      },
      token,
    );
    const firestoreSynced = await mirrorAgendaToFirestore(res.agenda);
    notifyUpdated();
    return {...res, firestoreSynced};
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    const full = await readFullAgendaStateFromFirestore();
    const nextAgenda: AgendaConfig = {
      ...full.agenda,
      whatsappPhone: cleanPhone !== undefined ? cleanPhone : full.agenda.whatsappPhone || '',
      whatsappFooterMessage: message.trim().slice(0, 600),
      updatedAt: new Date().toISOString(),
    };
    const firestoreSynced = await mirrorAgendaToFirestore(nextAgenda);
    if (!firestoreSynced) {
      throw new ApiError('Não foi possível salvar as configurações de WhatsApp no Firebase.', 500);
    }
    notifyUpdated();
    return {ok: true, agenda: nextAgenda, firestoreSynced: true};
  }
}

export async function saveAdminServices(
  token: string,
  services: ManagedService[],
): Promise<{
  ok: boolean;
  services: ManagedService[];
  servicesUpdatedAt?: string;
  firestoreSynced: boolean;
}> {
  if (isFirestoreSessionToken(token)) {
    const servicesUpdatedAt = new Date().toISOString();
    const firestoreSynced = await mirrorServicesToFirestore(services, servicesUpdatedAt);
    if (!firestoreSynced) {
      throw new ApiError('Não foi possível salvar os serviços no Firebase.', 500);
    }
    return {
      ok: true,
      services,
      servicesUpdatedAt,
      firestoreSynced: true,
    };
  }
  try {
    const res = await requestJson<{
      ok: boolean;
      services: ManagedService[];
      servicesUpdatedAt?: string;
    }>(
      '/api/admin/services',
      {
        method: 'PUT',
        body: JSON.stringify({services}),
      },
      token,
    );
    const firestoreSynced = await mirrorServicesToFirestore(
      res.services,
      res.servicesUpdatedAt,
    );
    return {...res, firestoreSynced};
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    const servicesUpdatedAt = new Date().toISOString();
    const firestoreSynced = await mirrorServicesToFirestore(services, servicesUpdatedAt);
    if (!firestoreSynced) {
      throw new ApiError('Não foi possível salvar os serviços no Firebase.', 500);
    }
    return {
      ok: true,
      services,
      servicesUpdatedAt,
      firestoreSynced: true,
    };
  }
}

/**
 * Returns the compact compressed square data URL directly so service photos work
 * identically on AI Studio, GitHub, and Vercel without needing local server disk storage.
 */
export async function uploadServiceImage(
  _token: string,
  dataUrl: string,
  _serviceId?: string,
): Promise<{ok: boolean; imageUrl: string}> {
  if (!/^data:image\/(webp|jpeg|png);base64,/.test(dataUrl)) {
    throw new ApiError('Formato de imagem inválido. Envie JPG, PNG ou WebP.', 400);
  }
  if (dataUrl.length > 110_000) {
    throw new ApiError(
      'A imagem ficou muito grande. Tente escolher outra foto mais leve.',
      400,
    );
  }
  return {ok: true, imageUrl: dataUrl};
}

export interface UpdateBookingDetailsPayload {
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
}

export async function updateBookingStatus(
  token: string,
  id: string,
  status: BookingStatus,
): Promise<{
  ok: boolean;
  booking: BookingRecord;
  previousDate?: string;
  reservedSlots: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
}> {
  if (isFirestoreSessionToken(token)) {
    try {
      return await updateBookingStatusInFirestore(id, status);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error ? fsErr.message : 'Erro ao atualizar agendamento.',
        500,
      );
    }
  }
  try {
    const res = await requestJson<{
      ok: boolean;
      booking: BookingRecord;
      previousDate?: string;
      reservedSlots: Record<string, string[]>;
      reservedRanges?: Record<string, ReservedRange[]>;
    }>(
      `/api/admin/bookings/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({status}),
      },
      token,
    );
    void mirrorBookingStatusToFirestore(
      res.booking.id,
      res.booking.status,
      res.booking.date,
      res.reservedSlots[res.booking.date] || [],
      res.reservedRanges?.[res.booking.date],
    );
    return res;
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    try {
      return await updateBookingStatusInFirestore(id, status);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error ? fsErr.message : 'Erro ao atualizar agendamento.',
        500,
      );
    }
  }
}

export async function updateBookingDetails(
  token: string,
  id: string,
  payload: UpdateBookingDetailsPayload,
): Promise<{
  ok: boolean;
  booking: BookingRecord;
  previousDate: string;
  reservedSlots: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
}> {
  if (isFirestoreSessionToken(token)) {
    try {
      return await updateBookingDetailsInFirestore(id, payload);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error ? fsErr.message : 'Erro ao atualizar agendamento.',
        500,
      );
    }
  }
  try {
    const res = await requestJson<{
      ok: boolean;
      booking: BookingRecord;
      previousDate: string;
      reservedSlots: Record<string, string[]>;
      reservedRanges?: Record<string, ReservedRange[]>;
    }>(
      `/api/admin/bookings/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      token,
    );
    void mirrorBookingUpdateToFirestore(
      res.booking,
      res.previousDate,
      res.reservedSlots[res.booking.date] || [],
      res.reservedSlots[res.previousDate] || [],
      res.reservedRanges?.[res.booking.date],
      res.reservedRanges?.[res.previousDate],
    );
    return res;
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    try {
      return await updateBookingDetailsInFirestore(id, payload);
    } catch (fsErr) {
      if (fsErr instanceof FirestoreConflictError) {
        throw new ApiError(fsErr.message, fsErr.status);
      }
      throw new ApiError(
        fsErr instanceof Error ? fsErr.message : 'Erro ao atualizar agendamento.',
        500,
      );
    }
  }
}

export async function deleteBooking(
  token: string,
  id: string,
): Promise<{
  ok: boolean;
  deletedDate?: string;
  reservedSlots: Record<string, string[]>;
  reservedRanges?: Record<string, ReservedRange[]>;
}> {
  if (isFirestoreSessionToken(token)) {
    return await deleteBookingInFirestore(id);
  }
  try {
    const res = await requestJson<{
      ok: boolean;
      deletedDate?: string;
      reservedSlots: Record<string, string[]>;
      reservedRanges?: Record<string, ReservedRange[]>;
    }>(
      `/api/admin/bookings/${encodeURIComponent(id)}`,
      {method: 'DELETE'},
      token,
    );
    void mirrorDeleteBookingInFirestore(
      id,
      res.deletedDate,
      res.deletedDate ? res.reservedSlots[res.deletedDate] || [] : undefined,
      res.deletedDate ? res.reservedRanges?.[res.deletedDate] : undefined,
    );
    return res;
  } catch (err) {
    if (!isUnavailableApiError(err)) {
      throw err;
    }
    return await deleteBookingInFirestore(id);
  }
}
