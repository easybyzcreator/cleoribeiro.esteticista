import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowDownAZ,
  ArrowLeft,
  ArrowUp,
  Ban,
  Calendar as CalendarIcon,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Link2,
  List,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {SITE_META, TREATMENTS} from '../data/siteContent';
import {
  ApiError,
  changeAdminPassword,
  deleteBooking,
  fetchAdminAgenda,
  fetchAdminStatus,
  loginAdmin,
  logoutAdmin,
  saveAdminAgenda,
  saveAdminServices,
  saveAdminWhatsappMessage,
  setupAdminPassword,
  updateBookingDetails,
  updateBookingStatus,
  uploadServiceImage,
} from '../lib/agendaApi';
import {compressImageToSquareDataUrl} from '../lib/imageUpload';
import {
  DEFAULT_SERVICES,
  DEFAULT_STUDIO_WHATSAPP_PHONE,
  WEEKDAY_LABELS_PT,
  WEEKDAY_ORDER,
  buildBookingWhatsAppSummary,
  buildWhatsAppHref,
  createDefaultAgenda,
  displayPriceLabel,
  expandDateRange,
  formatCurrencyMask,
  formatDurationLabel,
  generateTimeSlots,
  getSlotsForDate,
  isoToDisplayDate,
  maskInputToPriceLabel,
  minutesToTime,
  parseDurationLabelToMinutes,
  priceLabelToMaskInput,
  sortAndUniqueSlots,
  timeToMinutes,
  toIsoDate,
  type AgendaConfig,
  type BookingRecord,
  type BookingStatus,
  type ManagedService,
} from '../types/agenda';
import {AdminQrCodesTab} from './AdminQrCodesTab';
import {Modal} from './Modal';

interface AdminPageProps {
  onBackToSite: () => void;
}

type AdminTab = 'agenda' | 'services' | 'bookings' | 'qrcodes' | 'security';
type BookingsViewMode = 'calendar' | 'list';

const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const WEEKDAYS_CAL_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const WEEKDAYS_WEEK_GRID_PT = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const INTERVAL_OPTIONS = [30, 45, 60, 90, 120];

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function getStartOfWeekSunday(d: Date): Date {
  const base = startOfDay(d);
  base.setDate(base.getDate() - base.getDay());
  return base;
}

function addDays(d: Date, days: number): Date {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function formatDateTimePtBR(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusBadgeInfo(status: BookingStatus): {
  label: string;
  cardBorder: string;
  pillClass: string;
} {
  if (status === 'confirmed') {
    return {
      label: 'Confirmado',
      cardBorder: 'border-[#21A68E] bg-[#F2FBF8]',
      pillClass: 'bg-[#1E6A68] text-white',
    };
  }
  if (status === 'cancelled') {
    return {
      label: 'Cancelado',
      cardBorder: 'border-[#E6BDBD] bg-[#FDF5F5]',
      pillClass: 'bg-[#8F3131] text-white',
    };
  }
  return {
    label: 'Reservado',
    cardBorder: 'border-[#DFC68E] bg-[#FFFBF0]',
    pillClass: 'bg-[#C4820E] text-white',
  };
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({checked, onChange, label}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
      checked ? 'bg-[#2D9B93]' : 'bg-[#C8D8D7]'
    }`}
  >
    <span
      className={`pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const AdminPage: React.FC<AdminPageProps> = ({onBackToSite}) => {
  const today = useMemo(() => startOfDay(new Date()), []);

  // Auth status & in-memory Bearer token (never persisted in localStorage/sessionStorage)
  const [statusLoading, setStatusLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envOverrideActive, setEnvOverrideActive] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(true);
  const [rulesBlocked, setRulesBlocked] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState('anonimo');

  // Login / first-run setup form
  const [usernameInput, setUsernameInput] = useState('anonimo');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmSetupPassword, setConfirmSetupPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // Panel state
  const [activeTab, setActiveTab] = useState<AdminTab>('agenda');
  const [dataLoading, setDataLoading] = useState(false);
  const [savingAgenda, setSavingAgenda] = useState(false);
  const [savingServices, setSavingServices] = useState(false);
  const [dirtyAgenda, setDirtyAgenda] = useState(false);
  const [dirtyServices, setDirtyServices] = useState(false);
  const [toast, setToast] = useState<{type: 'success' | 'error'; message: string} | null>(null);

  const [agenda, setAgenda] = useState<AgendaConfig>(() => createDefaultAgenda());
  const [services, setServices] = useState<ManagedService[]>(() =>
    DEFAULT_SERVICES.map((s) => ({...s})),
  );
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [reservedSlots, setReservedSlots] = useState<Record<string, string[]>>({});

  // Weekly manual slot input
  const [newWeeklyTime, setNewWeeklyTime] = useState<Record<string, string>>({});

  // Calendar override state
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIso, setSelectedIso] = useState(() => toIsoDate(today));
  const [newOverrideTime, setNewOverrideTime] = useState('10:00');
  const [overrideNoteDraft, setOverrideNoteDraft] = useState('');

  // Date-range block form
  const [blockStartDate, setBlockStartDate] = useState('');
  const [blockEndDate, setBlockEndDate] = useState('');
  const [blockReason, setBlockReason] = useState('');

  // Service form state
  const svcNameInputRef = useRef<HTMLInputElement | null>(null);
  const svcImageInputRef = useRef<HTMLInputElement | null>(null);
  const serviceFormSectionRef = useRef<HTMLElement | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcName, setSvcName] = useState('');
  const [svcCategory, setSvcCategory] = useState<'Facial' | 'Corporal'>('Facial');
  const [svcPriceMask, setSvcPriceMask] = useState('');
  const [svcDuration, setSvcDuration] = useState('60');
  const [svcNotes, setSvcNotes] = useState('');
  const [svcDescription, setSvcDescription] = useState('');
  const [svcImageUrl, setSvcImageUrl] = useState('');
  const [svcUploadingImage, setSvcUploadingImage] = useState(false);
  const [svcActive, setSvcActive] = useState(true);

  // Bookings view & modal state
  const [bookingsView, setBookingsView] = useState<BookingsViewMode>('calendar');
  const [weekStart, setWeekStart] = useState<Date>(() => getStartOfWeekSunday(today));
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [isEditingBooking, setIsEditingBooking] = useState(false);
  const [bookingSaving, setBookingSaving] = useState(false);
  const [editBookName, setEditBookName] = useState('');
  const [editBookEmail, setEditBookEmail] = useState('');
  const [editBookPhone, setEditBookPhone] = useState('');
  const [editBookDate, setEditBookDate] = useState('');
  const [editBookTime, setEditBookTime] = useState('');
  const [editBookTreatmentId, setEditBookTreatmentId] = useState('');
  const [editBookTreatmentName, setEditBookTreatmentName] = useState('');
  const [editBookPriceMask, setEditBookPriceMask] = useState('');
  const [editBookDuration, setEditBookDuration] = useState('');
  const [editBookNotes, setEditBookNotes] = useState('');
  const [editBookStatus, setEditBookStatus] = useState<BookingStatus>('pending');
  const [whatsappPhoneDraft, setWhatsappPhoneDraft] = useState(DEFAULT_STUDIO_WHATSAPP_PHONE);
  const [whatsappFooterDraft, setWhatsappFooterDraft] = useState('');
  const [savingWhatsappFooter, setSavingWhatsappFooter] = useState(false);
  const [copiedBookingSummary, setCopiedBookingSummary] = useState(false);

  // Password change state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [showPwdFields, setShowPwdFields] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({type, message});
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const status = await fetchAdminStatus();
      setSetupRequired(status.setupRequired);
      setEnvOverrideActive(status.envOverrideActive);
      setEnvConfigured(status.envConfigured !== false);
      setRulesBlocked(Boolean(status.rulesBlocked));
      setAdminUser(status.username || 'anonimo');
      setUsernameInput(status.username || 'anonimo');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Erro ao verificar o estado do painel.',
      );
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const loadAdminData = useCallback(
    async (activeToken: string) => {
      setDataLoading(true);
      try {
        const res = await fetchAdminAgenda(activeToken);
        setAgenda(res.agenda);
        setWhatsappPhoneDraft(res.agenda.whatsappPhone || DEFAULT_STUDIO_WHATSAPP_PHONE);
        setWhatsappFooterDraft(res.agenda.whatsappFooterMessage || '');
        setServices(res.services || []);
        setBookings(res.bookings);
        setReservedSlots(res.reservedSlots);
        setDirtyAgenda(false);
        setDirtyServices(false);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setToken(null);
          setAuthError('Sua sessão expirou. Faça login novamente.');
        } else {
          showToast(
            'error',
            err instanceof Error ? err.message : 'Não foi possível carregar os dados.',
          );
        }
      } finally {
        setDataLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (token) {
      void loadAdminData(token);
    }
  }, [token, loadAdminData]);

  useEffect(() => {
    setOverrideNoteDraft(agenda.dateOverrides[selectedIso]?.note || '');
  }, [selectedIso, agenda.dateOverrides]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 6) {
      setAuthError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (passwordInput !== confirmSetupPassword) {
      setAuthError('As senhas não coincidem.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await setupAdminPassword(
        usernameInput.trim() || 'anonimo',
        passwordInput,
        confirmSetupPassword,
      );
      setSetupRequired(false);
      setAdminUser(res.username);
      setPasswordInput('');
      setConfirmSetupPassword('');
      setToken(res.token);
      showToast('success', 'Senha configurada com sucesso. Bem-vinda ao painel.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Não foi possível criar o acesso.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!usernameInput.trim() || !passwordInput) {
      setAuthError('Preencha usuário e senha.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(usernameInput.trim(), passwordInput);
      setAdminUser(res.username);
      setPasswordInput('');
      setToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Credenciais inválidas.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const activeToken = token;
    setToken(null);
    setPasswordInput('');
    if (activeToken) {
      try {
        await logoutAdmin(activeToken);
      } catch {
        // Ignore network error on logout.
      }
    }
  };

  // --- Weekly Schedule Mutations ---
  const toggleWeekday = (dayKey: string) => {
    setAgenda((prev) => {
      const current = prev.weeklySchedule[dayKey] || {
        enabled: false,
        startTime: '09:00',
        endTime: '19:00',
        intervalMinutes: 60,
        slots: [],
      };
      const nextEnabled = !current.enabled;
      const nextSlots =
        nextEnabled && current.slots.length === 0
          ? generateTimeSlots(current.startTime || '09:00', current.endTime || '19:00', current.intervalMinutes || 60)
          : current.slots;
      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [dayKey]: {
            ...current,
            enabled: nextEnabled,
            slots: nextSlots,
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const updateWeekdayRangeField = (
    dayKey: string,
    field: 'startTime' | 'endTime' | 'intervalMinutes',
    value: string | number,
  ) => {
    setAgenda((prev) => {
      const current = prev.weeklySchedule[dayKey];
      if (!current) return prev;
      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [dayKey]: {
            ...current,
            [field]: value,
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const regenerateWeekdaySlots = (dayKey: string) => {
    const cfg = agenda.weeklySchedule[dayKey];
    if (!cfg) return;
    const generated = generateTimeSlots(cfg.startTime, cfg.endTime, cfg.intervalMinutes);
    if (generated.length === 0) {
      showToast('error', 'A hora de fim deve ser posterior à hora de início.');
      return;
    }
    setAgenda((prev) => ({
      ...prev,
      weeklySchedule: {
        ...prev.weeklySchedule,
        [dayKey]: {
          ...prev.weeklySchedule[dayKey],
          enabled: true,
          slots: generated,
        },
      },
    }));
    setDirtyAgenda(true);
    showToast(
      'success',
      `${generated.length} horários gerados para ${WEEKDAY_LABELS_PT[dayKey]}.`,
    );
  };

  const addWeeklySlot = (dayKey: string) => {
    const candidate = (newWeeklyTime[dayKey] || '').trim();
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(candidate)) {
      showToast('error', 'Informe um horário válido (HH:MM).');
      return;
    }
    setAgenda((prev) => {
      const current = prev.weeklySchedule[dayKey];
      if (!current) return prev;
      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [dayKey]: {
            ...current,
            enabled: true,
            slots: sortAndUniqueSlots([...current.slots, candidate]),
          },
        },
      };
    });
    setNewWeeklyTime((prev) => ({...prev, [dayKey]: ''}));
    setDirtyAgenda(true);
  };

  const removeWeeklySlot = (dayKey: string, slot: string) => {
    setAgenda((prev) => {
      const current = prev.weeklySchedule[dayKey];
      if (!current) return prev;
      return {
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [dayKey]: {
            ...current,
            slots: current.slots.filter((s) => s !== slot),
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const copyMondayToWeekdays = () => {
    const monday = agenda.weeklySchedule['1'];
    if (!monday) return;
    setAgenda((prev) => ({
      ...prev,
      weeklySchedule: {
        ...prev.weeklySchedule,
        '2': {...monday, slots: [...monday.slots]},
        '3': {...monday, slots: [...monday.slots]},
        '4': {...monday, slots: [...monday.slots]},
        '5': {...monday, slots: [...monday.slots]},
      },
    }));
    setDirtyAgenda(true);
    showToast('success', 'Regra de segunda-feira copiada para terça a sexta.');
  };

  // --- Date Override & Range Blocking ---
  const calendarCells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const days = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startOffset = (first.getDay() + 6) % 7;
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i += 1) cells.push(null);
    for (let d = 1; d <= days; d += 1) cells.push(new Date(viewYear, viewMonth, d));
    return cells;
  }, [viewYear, viewMonth]);

  const setOverrideMode = (mode: 'default' | 'closed' | 'custom') => {
    setAgenda((prev) => {
      const nextOverrides = {...prev.dateOverrides};
      if (mode === 'default') {
        delete nextOverrides[selectedIso];
      } else if (mode === 'closed') {
        nextOverrides[selectedIso] = {
          closed: true,
          slots: [],
          note: overrideNoteDraft.trim() || undefined,
        };
      } else {
        const existing = nextOverrides[selectedIso];
        const parts = selectedIso.split('-').map(Number);
        const weekdayKey = String(new Date(parts[0], parts[1] - 1, parts[2]).getDay());
        const weekdayCfg = prev.weeklySchedule[weekdayKey];
        const seedSlots =
          existing && !existing.closed && existing.slots.length > 0
            ? existing.slots
            : weekdayCfg && weekdayCfg.slots.length > 0
              ? weekdayCfg.slots
              : ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
        nextOverrides[selectedIso] = {
          closed: false,
          startTime: existing?.startTime || weekdayCfg?.startTime || '09:00',
          endTime: existing?.endTime || weekdayCfg?.endTime || '19:00',
          intervalMinutes: existing?.intervalMinutes || weekdayCfg?.intervalMinutes || 60,
          slots: sortAndUniqueSlots(seedSlots),
          blockedSlots: existing?.blockedSlots || [],
          note: overrideNoteDraft.trim() || undefined,
        };
      }
      return {...prev, dateOverrides: nextOverrides};
    });
    setDirtyAgenda(true);
  };

  const handleOverrideNoteBlur = () => {
    if (!agenda.dateOverrides[selectedIso]) return;
    setAgenda((prev) => {
      const current = prev.dateOverrides[selectedIso];
      if (!current) return prev;
      return {
        ...prev,
        dateOverrides: {
          ...prev.dateOverrides,
          [selectedIso]: {
            ...current,
            note: overrideNoteDraft.trim() || undefined,
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const updateOverrideRangeField = (
    field: 'startTime' | 'endTime' | 'intervalMinutes',
    value: string | number,
  ) => {
    setAgenda((prev) => {
      const current = prev.dateOverrides[selectedIso];
      if (!current || current.closed) return prev;
      return {
        ...prev,
        dateOverrides: {
          ...prev.dateOverrides,
          [selectedIso]: {
            ...current,
            [field]: value,
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const regenerateOverrideSlots = () => {
    const current = agenda.dateOverrides[selectedIso];
    if (!current || current.closed) return;
    const generated = generateTimeSlots(
      current.startTime || '09:00',
      current.endTime || '19:00',
      current.intervalMinutes || 60,
    );
    if (generated.length === 0) {
      showToast('error', 'A hora de fim deve ser posterior à hora de início.');
      return;
    }
    setAgenda((prev) => ({
      ...prev,
      dateOverrides: {
        ...prev.dateOverrides,
        [selectedIso]: {
          ...prev.dateOverrides[selectedIso],
          slots: generated,
          blockedSlots: (prev.dateOverrides[selectedIso].blockedSlots || []).filter((b) =>
            generated.includes(b),
          ),
        },
      },
    }));
    setDirtyAgenda(true);
    showToast('success', `${generated.length} horários gerados para ${isoToDisplayDate(selectedIso)}.`);
  };

  const toggleBlockedOverrideSlot = (slot: string) => {
    setAgenda((prev) => {
      const current = prev.dateOverrides[selectedIso];
      if (!current || current.closed) return prev;
      const blockedSet = new Set(current.blockedSlots || []);
      if (blockedSet.has(slot)) {
        blockedSet.delete(slot);
      } else {
        blockedSet.add(slot);
      }
      return {
        ...prev,
        dateOverrides: {
          ...prev.dateOverrides,
          [selectedIso]: {
            ...current,
            blockedSlots: Array.from(blockedSet).sort((a, b) => a.localeCompare(b)),
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const addOverrideSlot = () => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(newOverrideTime)) {
      showToast('error', 'Informe um horário válido (HH:MM).');
      return;
    }
    setAgenda((prev) => {
      const current = prev.dateOverrides[selectedIso];
      const baseSlots = current && !current.closed ? current.slots : [];
      const blocked = (current?.blockedSlots || []).filter((b) => b !== newOverrideTime);
      return {
        ...prev,
        dateOverrides: {
          ...prev.dateOverrides,
          [selectedIso]: {
            closed: false,
            startTime: current?.startTime || '09:00',
            endTime: current?.endTime || '19:00',
            intervalMinutes: current?.intervalMinutes || 60,
            slots: sortAndUniqueSlots([...baseSlots, newOverrideTime]),
            blockedSlots: blocked,
            note: overrideNoteDraft.trim() || undefined,
          },
        },
      };
    });
    setDirtyAgenda(true);
  };

  const removeOverrideForKey = (isoKey: string) => {
    setAgenda((prev) => {
      const nextOverrides = {...prev.dateOverrides};
      delete nextOverrides[isoKey];
      return {...prev, dateOverrides: nextOverrides};
    });
    setDirtyAgenda(true);
  };

  const handleAddBlockRange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockStartDate) {
      showToast('error', 'Escolha pelo menos a data inicial para bloquear.');
      return;
    }
    if (blockEndDate && blockEndDate < blockStartDate) {
      showToast('error', 'A data final não pode ser anterior à data inicial.');
      return;
    }
    const dates = expandDateRange(blockStartDate, blockEndDate || blockStartDate);
    if (dates.length === 0) {
      showToast('error', 'Intervalo de datas inválido.');
      return;
    }
    setAgenda((prev) => {
      const nextOverrides = {...prev.dateOverrides};
      for (const d of dates) {
        nextOverrides[d] = {
          closed: true,
          slots: [],
          note: blockReason.trim() || 'Dia bloqueado',
        };
      }
      return {...prev, dateOverrides: nextOverrides};
    });
    setBlockStartDate('');
    setBlockEndDate('');
    setBlockReason('');
    setDirtyAgenda(true);
    showToast(
      'success',
      `${dates.length} ${dates.length === 1 ? 'dia bloqueado' : 'dias bloqueados'}. Clique em "Salvar alterações no site" para publicar.`,
    );
  };

  const handleSaveAgenda = async () => {
    if (!token) return;
    setSavingAgenda(true);
    try {
      const res = await saveAdminAgenda(token, {
        weeklySchedule: agenda.weeklySchedule,
        dateOverrides: agenda.dateOverrides,
        whatsappPhone: agenda.whatsappPhone,
        whatsappFooterMessage: agenda.whatsappFooterMessage,
      });
      setAgenda(res.agenda);
      setReservedSlots(res.reservedSlots);
      setDirtyAgenda(false);
      showToast('success', 'Agenda salva! Os dias, bloqueios e horários já estão ativos no site.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
        setAuthError('Sessão expirada. Faça login novamente.');
      } else {
        showToast('error', err instanceof Error ? err.message : 'Erro ao salvar a agenda.');
      }
    } finally {
      setSavingAgenda(false);
    }
  };

  // --- Services CRUD ---
  const treatmentFallbackById = useMemo(
    () => new Map(TREATMENTS.map((t) => [t.id, t])),
    [],
  );

  const resolveServicePreviewImage = (svc: Pick<ManagedService, 'id' | 'imageUrl'>): string =>
    svc.imageUrl || treatmentFallbackById.get(svc.id)?.imageUrl || '';

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setSvcName('');
    setSvcCategory('Facial');
    setSvcPriceMask('');
    setSvcDuration('60');
    setSvcNotes('');
    setSvcDescription('');
    setSvcImageUrl('');
    setSvcUploadingImage(false);
    setSvcActive(true);
    if (svcImageInputRef.current) svcImageInputRef.current.value = '';
  };

  const startEditService = (svc: ManagedService) => {
    setEditingServiceId(svc.id);
    setSvcName(svc.name);
    setSvcCategory(svc.category);
    setSvcPriceMask(priceLabelToMaskInput(svc.priceLabel));
    setSvcDuration(String(svc.durationMinutes || 0));
    setSvcNotes(svc.notes);
    setSvcDescription(svc.description || '');
    setSvcImageUrl(svc.imageUrl || '');
    setSvcActive(svc.active);
    if (svcImageInputRef.current) svcImageInputRef.current.value = '';

    // Smooth scroll back to top/form so admin doesn't have to scroll manually
    window.scrollTo({top: 0, behavior: 'smooth'});
    window.setTimeout(() => {
      svcNameInputRef.current?.focus({preventScroll: true});
    }, 280);
  };

  const handleServiceImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!token) {
      showToast('error', 'Sua sessão expirou. Faça login novamente.');
      return;
    }

    setSvcUploadingImage(true);
    try {
      const compressedDataUrl = await compressImageToSquareDataUrl(file, 360, 0.72);
      const uploaded = await uploadServiceImage(
        token,
        compressedDataUrl,
        editingServiceId || svcName || 'servico',
      );
      setSvcImageUrl(uploaded.imageUrl);
      if (editingServiceId) {
        setServices((prev) =>
          prev.map((s) =>
            s.id === editingServiceId ? {...s, imageUrl: uploaded.imageUrl} : s,
          ),
        );
        setDirtyServices(true);
        showToast(
          'success',
          'Foto enviada e otimizada! Clique em "Salvar serviços no site" para publicar.',
        );
      } else {
        showToast('success', 'Foto enviada e otimizada! Agora adicione o serviço na lista.');
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
      } else {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Não foi possível enviar a foto.',
        );
      }
    } finally {
      setSvcUploadingImage(false);
    }
  };

  const handleRemoveServiceImage = () => {
    setSvcImageUrl('');
    if (editingServiceId) {
      setServices((prev) =>
        prev.map((s) => (s.id === editingServiceId ? {...s, imageUrl: undefined} : s)),
      );
      setDirtyServices(true);
    }
  };

  const persistServicesNow = async (nextList: ManagedService[], successMsg: string) => {
    if (!token) {
      setDirtyServices(true);
      return;
    }
    setSavingServices(true);
    try {
      const res = await saveAdminServices(token, nextList);
      setServices(res.services);
      setDirtyServices(false);
      if (res.firestoreSynced) {
        showToast('success', successMsg);
      } else {
        showToast(
          'error',
          'Salvo neste painel, mas o Firebase recusou a gravação. Atualize as regras do Firestore para sincronizar no link do cliente.',
        );
      }
    } catch (err) {
      setDirtyServices(true);
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
      } else {
        showToast('error', err instanceof Error ? err.message : 'Erro ao salvar serviços.');
      }
    } finally {
      setSavingServices(false);
    }
  };

  const handleServiceFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = svcName.trim();
    if (!trimmedName) {
      showToast('error', 'Informe o nome do serviço.');
      return;
    }
    const parsedMinutes = Math.max(0, Math.min(480, Math.round(Number(svcDuration) || 0)));
    const finalPrice = maskInputToPriceLabel(svcPriceMask);
    const durationLabel = formatDurationLabel(parsedMinutes);
    const trimmedDescription = svcDescription.trim();
    const trimmedImageUrl = svcImageUrl.trim();

    let nextServices: ManagedService[];
    let successMsg: string;

    if (editingServiceId) {
      nextServices = services.map((s) => {
        if (s.id !== editingServiceId) return s;
        const updated: ManagedService = {
          id: s.id,
          name: trimmedName,
          category: svcCategory,
          priceLabel: finalPrice,
          durationMinutes: parsedMinutes,
          durationLabel,
          notes: svcNotes.trim(),
          active: svcActive,
        };
        if (trimmedDescription) updated.description = trimmedDescription;
        if (trimmedImageUrl) updated.imageUrl = trimmedImageUrl;
        return updated;
      });
      successMsg = 'Serviço atualizado e salvo no site!';
    } else {
      const slug = trimmedName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32);
      const id = `${slug || 'servico'}-${Date.now().toString(36).slice(-4)}`;
      const created: ManagedService = {
        id,
        name: trimmedName,
        category: svcCategory,
        priceLabel: finalPrice,
        durationMinutes: parsedMinutes,
        durationLabel,
        notes: svcNotes.trim(),
        active: svcActive,
      };
      if (trimmedDescription) created.description = trimmedDescription;
      if (trimmedImageUrl) created.imageUrl = trimmedImageUrl;
      nextServices = [...services, created];
      successMsg = 'Serviço adicionado e salvo no site!';
    }

    setServices(nextServices);
    setDirtyServices(true);
    resetServiceForm();
    void persistServicesNow(nextServices, successMsg);
  };

  const toggleServiceActive = (id: string) => {
    const nextServices = services.map((s) => (s.id === id ? {...s, active: !s.active} : s));
    setServices(nextServices);
    setDirtyServices(true);
    void persistServicesNow(nextServices, 'Visibilidade atualizada e salva no site!');
  };

  const removeService = (id: string) => {
    const nextServices = services.filter((s) => s.id !== id);
    setServices(nextServices);
    if (editingServiceId === id) resetServiceForm();
    setDirtyServices(true);
    void persistServicesNow(nextServices, 'Serviço removido e lista atualizada no site!');
  };

  const handleSaveServices = async () => {
    await persistServicesNow(
      services,
      'Serviços salvos! Valores e durações já aparecem no site.',
    );
  };

  const moveService = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;
    const next = [...services];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setServices(next);
    setDirtyServices(true);
    void persistServicesNow(next, 'Ordem dos serviços atualizada e salva no site!');
  };

  const sortServicesAlphabetically = () => {
    if (services.length < 2) return;
    const next = [...services].sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR', {sensitivity: 'base'}),
    );
    setServices(next);
    setDirtyServices(true);
    void persistServicesNow(
      next,
      'Serviços organizados em ordem alfabética (A–Z) e salvos no site!',
    );
  };

  const handleSaveWhatsappFooter = async () => {
    if (!token) return;
    setSavingWhatsappFooter(true);
    try {
      const res = await saveAdminWhatsappMessage(
        token,
        whatsappFooterDraft.trim(),
        whatsappPhoneDraft.trim(),
      );
      setAgenda(res.agenda);
      setWhatsappPhoneDraft(res.agenda.whatsappPhone || DEFAULT_STUDIO_WHATSAPP_PHONE);
      setWhatsappFooterDraft(res.agenda.whatsappFooterMessage || '');
      if (res.firestoreSynced) {
        showToast('success', 'Número e mensagem do WhatsApp salvos e ativos no site!');
      } else {
        showToast(
          'error',
          'Configurações salvas neste painel, mas o Firebase recusou a gravação.',
        );
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
      } else {
        showToast(
          'error',
          err instanceof Error
            ? err.message
            : 'Erro ao salvar as configurações de WhatsApp.',
        );
      }
    } finally {
      setSavingWhatsappFooter(false);
    }
  };

  // --- Booking Modal & Actions ---
  const openBookingModal = (b: BookingRecord, startInEditMode = false) => {
    setSelectedBooking(b);
    setEditBookName(b.fullName);
    setEditBookEmail(b.email);
    setEditBookPhone(b.phone);
    setEditBookDate(b.date);
    setEditBookTime(b.time);
    setEditBookTreatmentId(b.treatmentId);
    setEditBookTreatmentName(b.treatmentName);
    setEditBookPriceMask(priceLabelToMaskInput(b.servicePrice));
    setEditBookDuration(b.serviceDuration || 'Sob avaliação');
    setEditBookNotes(b.notes || '');
    setEditBookStatus(b.status);
    setIsEditingBooking(startInEditMode);
  };

  const closeBookingModal = () => {
    setSelectedBooking(null);
    setIsEditingBooking(false);
  };

  const handleEditBookingServiceChange = (newTreatmentId: string) => {
    setEditBookTreatmentId(newTreatmentId);
    const found = services.find((s) => s.id === newTreatmentId);
    if (found) {
      setEditBookTreatmentName(found.name);
      setEditBookPriceMask(priceLabelToMaskInput(found.priceLabel));
      setEditBookDuration(found.durationLabel);
      return;
    }
    if (newTreatmentId === 'avaliacao') {
      setEditBookTreatmentName('Avaliação personalizada');
      setEditBookPriceMask('');
      setEditBookDuration('Sob avaliação');
    }
  };

  const handleSaveBookingEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedBooking) return;
    if (!editBookName.trim()) {
      showToast('error', 'Informe o nome completo do cliente.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editBookEmail.trim())) {
      showToast('error', 'Informe um e-mail válido.');
      return;
    }
    if (!editBookDate || !/^([01]\d|2[0-3]):[0-5]\d$/.test(editBookTime)) {
      showToast('error', 'Informe uma data e horário válidos.');
      return;
    }

    setBookingSaving(true);
    try {
      const res = await updateBookingDetails(token, selectedBooking.id, {
        fullName: editBookName.trim(),
        email: editBookEmail.trim(),
        phone: editBookPhone.trim(),
        date: editBookDate,
        time: editBookTime,
        treatmentId: editBookTreatmentId || selectedBooking.treatmentId,
        treatmentName: editBookTreatmentName.trim() || selectedBooking.treatmentName,
        servicePrice: maskInputToPriceLabel(editBookPriceMask),
        serviceDuration: editBookDuration.trim() || 'Sob avaliação',
        notes: editBookNotes.trim(),
        status: editBookStatus,
      });
      setBookings((prev) => prev.map((b) => (b.id === res.booking.id ? res.booking : b)));
      setReservedSlots(res.reservedSlots);
      setSelectedBooking(res.booking);
      setIsEditingBooking(false);
      showToast('success', 'Agendamento atualizado! Os horários no site já foram sincronizados.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
      } else {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Erro ao atualizar o agendamento.',
        );
      }
    } finally {
      setBookingSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    if (!token) return;
    try {
      const res = await updateBookingStatus(token, id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? res.booking : b)));
      setReservedSlots(res.reservedSlots);
      if (selectedBooking?.id === id) {
        setSelectedBooking(res.booking);
        setEditBookStatus(res.booking.status);
      }
      const label =
        status === 'confirmed'
          ? 'Agendamento confirmado! O horário segue bloqueado no site.'
          : status === 'cancelled'
            ? 'Agendamento cancelado — horário liberado no site.'
            : 'Agendamento marcado como reservado (pendente) — horário bloqueado no site.';
      showToast('success', label);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
      } else {
        showToast('error', err instanceof Error ? err.message : 'Erro ao atualizar agendamento.');
      }
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!token) return;
    try {
      const res = await deleteBooking(token, id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setReservedSlots(res.reservedSlots);
      if (selectedBooking?.id === id) {
        closeBookingModal();
      }
      showToast('success', 'Agendamento excluído — horário liberado no site.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Erro ao excluir agendamento.');
    }
  };

  // --- Change Password ---
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (newPwd.length < 6) {
      showToast('error', 'A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPwd !== confirmNewPwd) {
      showToast('error', 'A confirmação da nova senha não coincide.');
      return;
    }
    setPwdSaving(true);
    try {
      await changeAdminPassword(token, currentPwd, newPwd, confirmNewPwd);
      setCurrentPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
      showToast('success', 'Senha alterada com sucesso!');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401 && err.message.includes('Sessão')) {
        setToken(null);
      } else {
        showToast('error', err instanceof Error ? err.message : 'Não foi possível alterar a senha.');
      }
    } finally {
      setPwdSaving(false);
    }
  };

  const selectedOverride = agenda.dateOverrides[selectedIso];
  const selectedMode: 'default' | 'closed' | 'custom' = !selectedOverride
    ? 'default'
    : selectedOverride.closed
      ? 'closed'
      : 'custom';
  const sortedOverrides = useMemo(
    () => Object.entries(agenda.dateOverrides).sort(([a], [b]) => a.localeCompare(b)),
    [agenda.dateOverrides],
  );
  const blockedDays = useMemo(
    () => sortedOverrides.filter(([, ov]) => ov.closed),
    [sortedOverrides],
  );
  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'pending').length,
    [bookings],
  );
  const weekDays = useMemo(() => {
    return Array.from({length: 7}, (_, idx) => {
      const dateObj = addDays(weekStart, idx);
      const iso = toIsoDate(dateObj);
      const dayBookings = bookings
        .filter((b) => b.date === iso)
        .sort((a, b) => a.time.localeCompare(b.time));
      return {
        dateObj,
        iso,
        label: WEEKDAYS_WEEK_GRID_PT[idx],
        display: isoToDisplayDate(iso),
        isToday: iso === toIsoDate(today),
        bookings: dayBookings,
      };
    });
  }, [weekStart, bookings, today]);
  const weekBookingsTotal = useMemo(
    () => weekDays.reduce((acc, day) => acc + day.bookings.length, 0),
    [weekDays],
  );

  // ---- AUTH SCREEN ----
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F4F7F6] text-[#1E6A68] flex flex-col">
        <header className="px-5 sm:px-8 py-5 flex items-center justify-between max-w-[1200px] w-full mx-auto">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#1E6A68] hover:text-[#2D9B93] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar ao site</span>
          </button>
          <span className="text-[11.5px] uppercase tracking-[0.14em] text-[#3B6F6D]">
            Área reservada
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-[440px] rounded-[28px] bg-[#FCFEFD] border border-[#D2DEDD] p-7 sm:p-9 shadow-[0_24px_60px_-28px_rgba(30,106,104,0.22)]">
            <div className="flex flex-col items-center text-center mb-7">
              <span className="h-20 w-20 rounded-full bg-white border border-[#D2DEDD] overflow-hidden flex items-center justify-center shadow-sm">
                <img
                  src={SITE_META.logoUrl}
                  alt={SITE_META.brandName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain scale-[1.12]"
                />
              </span>
              <h1 className="mt-5 font-serif text-[32px] leading-tight font-normal text-[#1E6A68]">
                {setupRequired ? 'Primeiro acesso' : 'Painel de Agenda'}
              </h1>
              <p className="mt-2 text-[14px] text-[#3B6F6D] max-w-[34ch]">
                {setupRequired
                  ? 'Defina a senha inicial do administrador para proteger sua agenda.'
                  : 'Entre com suas credenciais para gerenciar agenda, bloqueios e serviços.'}
              </p>
            </div>

            {statusLoading ? (
              <div className="py-8 text-center text-[14px] text-[#3B6F6D] flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Carregando…</span>
              </div>
            ) : (
              <form
                onSubmit={setupRequired ? handleSetupSubmit : handleLoginSubmit}
                className="space-y-4"
                noValidate
              >
                {rulesBlocked && (
                  <div className="rounded-[12px] bg-[#FFF8E8] border border-[#EAD4A2] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#6E5015]">
                    Para salvar e ler a senha no Firebase, adicione a permissão de{' '}
                    <strong>settings/admin</strong> nas regras do Firestore e clique em{' '}
                    <strong>Publicar</strong>.
                  </div>
                )}
                {!rulesBlocked && envOverrideActive && !envConfigured && (
                  <div className="rounded-[12px] bg-[#FFF8E8] border border-[#EAD4A2] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#6E5015]">
                    Configure a senha inicial abaixo para ativar o painel no Firebase.
                  </div>
                )}
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                  >
                    Usuário
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="anonimo"
                    className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                  >
                    {setupRequired ? 'Definir senha inicial' : 'Senha'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showAuthPassword ? 'text' : 'password'}
                      autoComplete={setupRequired ? 'new-password' : 'current-password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={setupRequired ? 'Mínimo 6 caracteres' : 'Digite sua senha'}
                      className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 pr-10 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      aria-label={showAuthPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3B6F6D] hover:text-[#1E6A68] p-1 cursor-pointer"
                    >
                      {showAuthPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {setupRequired && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                    >
                      Confirmar senha
                    </label>
                    <input
                      id="admin-password-confirm"
                      type={showAuthPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmSetupPassword}
                      onChange={(e) => setConfirmSetupPassword(e.target.value)}
                      placeholder="Repita a senha escolhida"
                      className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none"
                    />
                  </div>
                )}

                {authError && (
                  <p className="rounded-[12px] bg-[#FCEFEF] border border-[#EBCACA] px-3.5 py-2.5 text-[13px] text-[#8F3131]">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] disabled:opacity-60 text-[#F4F7F6] py-3 text-[14px] font-medium transition-colors cursor-pointer mt-2"
                >
                  {authSubmitting
                    ? 'Processando…'
                    : setupRequired
                      ? 'Salvar senha e entrar'
                      : 'Entrar no painel'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ---- AUTHENTICATED ADMIN PANEL ----
  return (
    <div className="min-h-screen bg-[#F4F7F6] text-[#1E6A68]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-[#1E6A68] text-[#F4F7F6] border-b border-[#2D807C]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-3.5">
            <span className="h-11 w-11 rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src={SITE_META.logoUrl}
                alt={SITE_META.brandName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain scale-[1.12]"
              />
            </span>
            <div>
              <p className="font-serif text-[21px] leading-none text-[#F4F7F6]">
                Painel Administrativo
              </p>
              <p className="text-[11.5px] text-[#CBE2E0] mt-1">
                Cléo Ribeiro · sessão ativa ({adminUser})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="#/links"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#5DA9A3] px-4 py-2 text-[12.5px] font-medium text-[#F4F7F6] hover:bg-[#277D7A] transition-colors cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ver link na bio</span>
            </a>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#5DA9A3] px-4 py-2 text-[12.5px] font-medium text-[#F4F7F6] hover:bg-[#277D7A] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver site</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F7F6] px-4 py-2 text-[12.5px] font-medium text-[#1E6A68] hover:bg-[#E2ECEB] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-3.5 sm:px-8 py-6 sm:py-8 space-y-6">
        {toast && (
          <div
            role="status"
            className={`rounded-[14px] px-4 py-3 text-[13.5px] flex items-center justify-between gap-3 border ${
              toast.type === 'success'
                ? 'bg-[#E3F2EF] border-[#9ECFC8] text-[#1E6A68]'
                : 'bg-[#FCEFEF] border-[#EBCACA] text-[#8F3131]'
            }`}
          >
            <span className="flex items-center gap-2">
              {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              <span>{toast.message}</span>
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Fechar aviso"
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs + Contextual Save Button */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap sm:inline-flex items-center rounded-2xl sm:rounded-full bg-[#E8EFEE] border border-[#CFDCDC] p-1 w-full sm:w-auto max-w-full gap-0.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('agenda')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'agenda'
                  ? 'bg-[#1E6A68] text-[#F4F7F6]'
                  : 'text-[#1E6A68] hover:text-[#2D9B93]'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Datas e horários</span>
              {dirtyAgenda && <span className="h-2 w-2 rounded-full bg-[#68B8B0]" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'services'
                  ? 'bg-[#1E6A68] text-[#F4F7F6]'
                  : 'text-[#1E6A68] hover:text-[#2D9B93]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Serviços ({services.length})</span>
              {dirtyServices && <span className="h-2 w-2 rounded-full bg-[#68B8B0]" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'bookings'
                  ? 'bg-[#1E6A68] text-[#F4F7F6]'
                  : 'text-[#1E6A68] hover:text-[#2D9B93]'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              <span>Agendamentos</span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-[#2D9B93] text-white px-2 py-0.5 text-[11px] tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qrcodes')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'qrcodes'
                  ? 'bg-[#1E6A68] text-[#F4F7F6]'
                  : 'text-[#1E6A68] hover:text-[#2D9B93]'
              }`}
            >
              <QrCode className="h-3.5 w-3.5 shrink-0" />
              <span>QR Codes</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'security'
                  ? 'bg-[#1E6A68] text-[#F4F7F6]'
                  : 'text-[#1E6A68] hover:text-[#2D9B93]'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 shrink-0" />
              <span>Alterar senha</span>
            </button>
          </div>

          {activeTab === 'agenda' && (
            <button
              type="button"
              onClick={() => void handleSaveAgenda()}
              disabled={savingAgenda || !dirtyAgenda}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                dirtyAgenda
                  ? 'bg-[#1E6A68] text-[#F4F7F6] hover:bg-[#2D9B93] shadow-sm'
                  : 'bg-[#D6E3E2] text-[#5B817F] cursor-not-allowed'
              }`}
            >
              <Save className="h-4 w-4" />
              <span>
                {savingAgenda
                  ? 'Salvando…'
                  : dirtyAgenda
                    ? 'Salvar alterações no site'
                    : 'Agenda sincronizada'}
              </span>
            </button>
          )}

          {activeTab === 'services' && (
            <button
              type="button"
              onClick={() => void handleSaveServices()}
              disabled={savingServices || !dirtyServices}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                dirtyServices
                  ? 'bg-[#1E6A68] text-[#F4F7F6] hover:bg-[#2D9B93] shadow-sm'
                  : 'bg-[#D6E3E2] text-[#5B817F] cursor-not-allowed'
              }`}
            >
              <Save className="h-4 w-4" />
              <span>
                {savingServices
                  ? 'Salvando…'
                  : dirtyServices
                    ? 'Salvar serviços no site'
                    : 'Serviços sincronizados'}
              </span>
            </button>
          )}
        </div>

        {dataLoading ? (
          <div className="py-16 text-center text-[14px] text-[#3B6F6D] flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Carregando dados…</span>
          </div>
        ) : activeTab === 'agenda' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Weekly Default Schedule with Start/End Hours */}
            <section className="lg:col-span-7 rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E3ECEB] pb-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                    REGRA PADRÃO
                  </p>
                  <h2 className="mt-1 font-serif text-[28px] leading-tight font-normal text-[#1E6A68]">
                    Horários por dia da semana
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#3B6F6D]">
                    Defina a hora de início e fim de cada dia, gere os horários e remova os que não
                    quer atender.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyMondayToWeekdays}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] transition-colors cursor-pointer shrink-0 w-fit"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar segunda p/ Seg–Sex</span>
                </button>
              </div>

              <div className="divide-y divide-[#E3ECEB]">
                {WEEKDAY_ORDER.map((dayKey) => {
                  const cfg = agenda.weeklySchedule[dayKey] || {
                    enabled: false,
                    startTime: '09:00',
                    endTime: '19:00',
                    intervalMinutes: 60,
                    slots: [],
                  };
                  return (
                    <div key={dayKey} className="py-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <ToggleSwitch
                            checked={cfg.enabled}
                            onChange={() => toggleWeekday(dayKey)}
                            label={`Ativar ou desativar ${WEEKDAY_LABELS_PT[dayKey]}`}
                          />
                          <span className="text-[15px] font-medium text-[#1E6A68]">
                            {WEEKDAY_LABELS_PT[dayKey]}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#3B6F6D] tabular-nums">
                          {cfg.enabled
                            ? `${cfg.startTime}–${cfg.endTime} · ${cfg.slots.length} ${cfg.slots.length === 1 ? 'horário' : 'horários'}`
                            : 'Fechado'}
                        </span>
                      </div>

                      {cfg.enabled && (
                        <div className="pl-0 sm:pl-14 space-y-3">
                          {/* Start / End Time Range Generator */}
                          <div className="flex flex-wrap items-end gap-2 rounded-[14px] bg-[#F1F6F5] border border-[#DCE7E6] p-3">
                            <div>
                              <label className="block text-[10.5px] uppercase tracking-[0.08em] text-[#3B6F6D] mb-1">
                                Começa às
                              </label>
                              <input
                                type="time"
                                value={cfg.startTime}
                                onChange={(e) =>
                                  updateWeekdayRangeField(dayKey, 'startTime', e.target.value)
                                }
                                className="rounded-[9px] border border-[#CFDCDC] bg-white px-2.5 py-1.5 text-[13px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10.5px] uppercase tracking-[0.08em] text-[#3B6F6D] mb-1">
                                Termina às
                              </label>
                              <input
                                type="time"
                                value={cfg.endTime}
                                onChange={(e) =>
                                  updateWeekdayRangeField(dayKey, 'endTime', e.target.value)
                                }
                                className="rounded-[9px] border border-[#CFDCDC] bg-white px-2.5 py-1.5 text-[13px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10.5px] uppercase tracking-[0.08em] text-[#3B6F6D] mb-1">
                                Intervalo
                              </label>
                              <select
                                value={cfg.intervalMinutes}
                                onChange={(e) =>
                                  updateWeekdayRangeField(
                                    dayKey,
                                    'intervalMinutes',
                                    Number(e.target.value),
                                  )
                                }
                                className="rounded-[9px] border border-[#CFDCDC] bg-white px-2.5 py-1.5 text-[13px] text-[#1E6A68] cursor-pointer focus:border-[#2D9B93] focus:outline-none"
                              >
                                {INTERVAL_OPTIONS.map((m) => (
                                  <option key={m} value={m}>
                                    {formatDurationLabel(m)}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={() => regenerateWeekdaySlots(dayKey)}
                              className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#1E6A68] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#2D9B93] transition-colors cursor-pointer"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>Gerar horários</span>
                            </button>
                          </div>

                          {/* Slot Chips */}
                          <div className="flex flex-wrap gap-2">
                            {cfg.slots.length === 0 ? (
                              <p className="text-[12.5px] text-[#7A9C9A]">
                                Sem horários definidos para este dia.
                              </p>
                            ) : (
                              cfg.slots.map((slot) => (
                                <span
                                  key={slot}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EFEE] border border-[#CFDCDC] pl-3 pr-2 py-1 text-[12.5px] font-medium text-[#1E6A68] tabular-nums"
                                >
                                  <span>{slot}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeWeeklySlot(dayKey, slot)}
                                    aria-label={`Remover ${slot}`}
                                    className="rounded-full p-0.5 hover:bg-[#8F3131] hover:text-white transition-colors cursor-pointer"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="time"
                              value={newWeeklyTime[dayKey] || ''}
                              onChange={(e) =>
                                setNewWeeklyTime((prev) => ({
                                  ...prev,
                                  [dayKey]: e.target.value,
                                }))
                              }
                              className="rounded-[10px] border border-[#CFDCDC] bg-white px-2.5 py-1.5 text-[13px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => addWeeklySlot(dayKey)}
                              className="inline-flex items-center gap-1 rounded-[10px] border border-[#2D9B93] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] transition-colors cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Adicionar horário extra</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* RIGHT: Date-Specific Hours/Blocking + Range Blocking Card */}
            <div className="lg:col-span-5 space-y-6">
              {/* Calendar + Single-Day Editor */}
              <section className="rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-6 sm:p-7 space-y-5">
                <div className="border-b border-[#E3ECEB] pb-4">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                    EXCEÇÕES POR DATA
                  </p>
                  <h2 className="mt-1 font-serif text-[28px] leading-tight font-normal text-[#1E6A68]">
                    Bloquear ou ajustar dia
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#3B6F6D]">
                    Escolha um dia no calendário para bloquear o dia todo, ajustar início/fim ou
                    bloquear apenas alguns horários.
                  </p>
                </div>

                <div className="rounded-[16px] bg-white border border-[#CFDCDC] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (viewMonth === 0) {
                          setViewMonth(11);
                          setViewYear((y) => y - 1);
                        } else {
                          setViewMonth((m) => m - 1);
                        }
                      }}
                      aria-label="Mês anterior"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <p className="font-serif text-[20px] text-[#1E6A68]">
                      {MONTHS_PT[viewMonth]} {viewYear}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (viewMonth === 11) {
                          setViewMonth(0);
                          setViewYear((y) => y + 1);
                        } else {
                          setViewMonth((m) => m + 1);
                        }
                      }}
                      aria-label="Próximo mês"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center mb-1">
                    {WEEKDAYS_CAL_PT.map((wd) => (
                      <span
                        key={wd}
                        className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#3B6F6D] py-1"
                      >
                        {wd}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((cell, idx) => {
                      if (!cell) return <span key={`e-${idx}`} className="h-9" />;
                      const iso = toIsoDate(cell);
                      const isSelected = iso === selectedIso;
                      const ov = agenda.dateOverrides[iso];
                      const info = getSlotsForDate(agenda, iso, reservedSlots[iso] || []);

                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => setSelectedIso(iso)}
                          className={`relative h-9 rounded-lg text-[13px] tabular-nums transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#1E6A68] text-white font-semibold'
                              : ov?.closed
                                ? 'bg-[#FCEFEF] text-[#8F3131] line-through'
                                : ov
                                  ? 'bg-[#DFF0EC] text-[#1E6A68] font-medium'
                                  : !info.open
                                    ? 'text-[#A7BFBD]'
                                    : 'text-[#1E6A68] hover:bg-[#E8EFEE]'
                          }`}
                        >
                          {cell.getDate()}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E3ECEB] flex flex-wrap items-center gap-3 text-[11px] text-[#3B6F6D]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#DFF0EC] border border-[#9ECFC8]" />
                      Personalizado
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#FCEFEF] border border-[#EBCACA]" />
                      Bloqueado
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#1E6A68]" />
                      Selecionado
                    </span>
                  </div>
                </div>

                {/* Selected Date Editor */}
                <div className="rounded-[16px] bg-[#E8EFEE] border border-[#D2DEDD] p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-medium text-[#1E6A68] tabular-nums">
                      Dia {isoToDisplayDate(selectedIso)}
                    </p>
                    <span className="text-[11px] uppercase tracking-[0.1em] text-[#3B6F6D]">
                      {selectedMode === 'default'
                        ? 'Padrão semanal'
                        : selectedMode === 'closed'
                          ? 'Dia bloqueado'
                          : 'Personalizado'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOverrideMode('default')}
                      className={`rounded-lg py-2 text-[12px] font-medium border transition-colors cursor-pointer ${
                        selectedMode === 'default'
                          ? 'bg-[#1E6A68] border-[#1E6A68] text-white'
                          : 'bg-white border-[#CFDCDC] text-[#1E6A68]'
                      }`}
                    >
                      Padrão
                    </button>
                    <button
                      type="button"
                      onClick={() => setOverrideMode('closed')}
                      className={`rounded-lg py-2 text-[12px] font-medium border transition-colors cursor-pointer ${
                        selectedMode === 'closed'
                          ? 'bg-[#8F3131] border-[#8F3131] text-white'
                          : 'bg-white border-[#CFDCDC] text-[#1E6A68]'
                      }`}
                    >
                      Bloquear dia
                    </button>
                    <button
                      type="button"
                      onClick={() => setOverrideMode('custom')}
                      className={`rounded-lg py-2 text-[12px] font-medium border transition-colors cursor-pointer ${
                        selectedMode === 'custom'
                          ? 'bg-[#2D9B93] border-[#2D9B93] text-white'
                          : 'bg-white border-[#CFDCDC] text-[#1E6A68]'
                      }`}
                    >
                      Ajustar horas
                    </button>
                  </div>

                  {selectedMode !== 'default' && (
                    <div>
                      <label
                        htmlFor="override-note"
                        className="block text-[12px] text-[#3B6F6D] mb-1"
                      >
                        Motivo / observação (opcional)
                      </label>
                      <input
                        id="override-note"
                        type="text"
                        value={overrideNoteDraft}
                        onChange={(e) => setOverrideNoteDraft(e.target.value)}
                        onBlur={handleOverrideNoteBlur}
                        placeholder="Ex.: Férias, feriado, formação"
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-1.5 text-[13px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                  )}

                  {selectedMode === 'custom' && selectedOverride && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-end gap-2 rounded-[12px] bg-white/80 border border-[#D2DEDD] p-2.5">
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.06em] text-[#3B6F6D] mb-1">
                            Começa
                          </label>
                          <input
                            type="time"
                            value={selectedOverride.startTime || '09:00'}
                            onChange={(e) =>
                              updateOverrideRangeField('startTime', e.target.value)
                            }
                            className="rounded-[8px] border border-[#CFDCDC] bg-white px-2 py-1 text-[12.5px] text-[#1E6A68] tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.06em] text-[#3B6F6D] mb-1">
                            Termina
                          </label>
                          <input
                            type="time"
                            value={selectedOverride.endTime || '19:00'}
                            onChange={(e) =>
                              updateOverrideRangeField('endTime', e.target.value)
                            }
                            className="rounded-[8px] border border-[#CFDCDC] bg-white px-2 py-1 text-[12.5px] text-[#1E6A68] tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.06em] text-[#3B6F6D] mb-1">
                            Intervalo
                          </label>
                          <select
                            value={selectedOverride.intervalMinutes || 60}
                            onChange={(e) =>
                              updateOverrideRangeField(
                                'intervalMinutes',
                                Number(e.target.value),
                              )
                            }
                            className="rounded-[8px] border border-[#CFDCDC] bg-white px-2 py-1 text-[12.5px] text-[#1E6A68]"
                          >
                            {INTERVAL_OPTIONS.map((m) => (
                              <option key={m} value={m}>
                                {formatDurationLabel(m)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={regenerateOverrideSlots}
                          className="rounded-[8px] bg-[#1E6A68] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#2D9B93] cursor-pointer"
                        >
                          Gerar
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11.5px] text-[#3B6F6D]">
                          Clique em um horário para <strong>bloquear</strong> (vermelho) ou{' '}
                          <strong>liberar</strong> (verde):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedOverride.slots.length === 0 ? (
                            <p className="text-[12.5px] text-[#3B6F6D]">
                              Adicione pelo menos um horário abaixo.
                            </p>
                          ) : (
                            selectedOverride.slots.map((slot) => {
                              const isBlocked = (selectedOverride.blockedSlots || []).includes(
                                slot,
                              );
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => toggleBlockedOverrideSlot(slot)}
                                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12.5px] font-medium tabular-nums border transition-colors cursor-pointer ${
                                    isBlocked
                                      ? 'bg-[#FCEFEF] border-[#EBCACA] text-[#8F3131] line-through'
                                      : 'bg-[#DFF0EC] border-[#9ECFC8] text-[#1E6A68] hover:bg-[#CFE6E1]'
                                  }`}
                                >
                                  <span>{slot}</span>
                                  {isBlocked && <Ban className="h-3 w-3" />}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="time"
                          value={newOverrideTime}
                          onChange={(e) => setNewOverrideTime(e.target.value)}
                          className="rounded-[10px] border border-[#CFDCDC] bg-white px-2.5 py-1.5 text-[13px] text-[#1E6A68] tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={addOverrideSlot}
                          className="inline-flex items-center gap-1 rounded-[10px] border border-[#2D9B93] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#1E6A68] hover:bg-[#F4F7F6] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Adicionar horário</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedMode === 'default' && (
                    <p className="text-[12.5px] text-[#3B6F6D]">
                      Este dia segue a regra semanal:{' '}
                      <strong className="text-[#1E6A68]">
                        {getSlotsForDate({...agenda, dateOverrides: {}}, selectedIso)
                          .allConfiguredSlots.length > 0
                          ? getSlotsForDate({...agenda, dateOverrides: {}}, selectedIso)
                              .allConfiguredSlots.join(', ')
                          : 'Fechado'}
                      </strong>
                      .
                    </p>
                  )}
                </div>
              </section>

              {/* Quick Block Date Range Card */}
              <section className="rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-6 space-y-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                    FÉRIAS & FERIADOS
                  </p>
                  <h3 className="mt-1 font-serif text-[24px] leading-tight font-normal text-[#1E6A68]">
                    Dias de bloqueio
                  </h3>
                  <p className="mt-1 text-[13px] text-[#3B6F6D]">
                    Bloqueie um único dia ou um período inteiro em que não vai atender.
                  </p>
                </div>

                <form onSubmit={handleAddBlockRange} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="block-start"
                        className="block text-[11.5px] font-medium text-[#1E6A68] mb-1"
                      >
                        Data inicial
                      </label>
                      <input
                        id="block-start"
                        type="date"
                        value={blockStartDate}
                        onChange={(e) => setBlockStartDate(e.target.value)}
                        required
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-2.5 py-2 text-[13px] text-[#1E6A68] tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="block-end"
                        className="block text-[11.5px] font-medium text-[#1E6A68] mb-1"
                      >
                        Data final (opcional)
                      </label>
                      <input
                        id="block-end"
                        type="date"
                        value={blockEndDate}
                        min={blockStartDate || undefined}
                        onChange={(e) => setBlockEndDate(e.target.value)}
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-2.5 py-2 text-[13px] text-[#1E6A68] tabular-nums"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="Motivo (ex.: Férias de verão, Feriado, Formação)"
                    className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13px] text-[#1E6A68]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-[#8F3131] hover:bg-[#7A2929] text-white py-2.5 text-[13px] font-medium transition-colors cursor-pointer"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    <span>Bloquear dia / período</span>
                  </button>
                </form>

                {blockedDays.length > 0 && (
                  <div className="pt-2 space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#3B6F6D]">
                      Dias bloqueados ({blockedDays.length})
                    </p>
                    {blockedDays.map(([isoKey, ov]) => (
                      <div
                        key={isoKey}
                        className="flex items-center justify-between gap-2 rounded-[10px] bg-[#FCEFEF] border border-[#EBCACA] px-3 py-2 text-[12.5px]"
                      >
                        <div>
                          <span className="font-medium text-[#8F3131] tabular-nums">
                            {isoToDisplayDate(isoKey)}
                          </span>
                          {ov.note && (
                            <span className="ml-2 text-[#6D3B3B]">· {ov.note}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeOverrideForKey(isoKey)}
                          aria-label={`Desbloquear ${isoToDisplayDate(isoKey)}`}
                          className="text-[#8F3131] hover:text-[#1E6A68] text-[11.5px] font-medium cursor-pointer"
                        >
                          Desbloquear
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {sortedOverrides.length > blockedDays.length && (
                  <div className="pt-2 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#3B6F6D]">
                      Dias com horários ajustados ({sortedOverrides.length - blockedDays.length})
                    </p>
                    {sortedOverrides
                      .filter(([, ov]) => !ov.closed)
                      .map(([isoKey, ov]) => {
                        const blockedCount = (ov.blockedSlots || []).length;
                        return (
                          <div
                            key={isoKey}
                            className="flex items-center justify-between gap-2 rounded-[10px] bg-white border border-[#D2DEDD] px-3 py-2 text-[12.5px]"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedIso(isoKey)}
                              className="text-left flex-1 cursor-pointer"
                            >
                              <span className="font-medium text-[#1E6A68] tabular-nums">
                                {isoToDisplayDate(isoKey)}
                              </span>
                              <span className="ml-2 text-[#2D9B93]">
                                {ov.slots.length - blockedCount} livres
                                {blockedCount > 0 ? ` · ${blockedCount} bloqueados` : ''}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeOverrideForKey(isoKey)}
                              aria-label={`Remover ajuste de ${isoToDisplayDate(isoKey)}`}
                              className="p-1 text-[#7A9C9A] hover:text-[#8F3131] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>
            </div>
          </div>
        ) : activeTab === 'services' ? (
          /* Services Tab: Manage Services, Prices (with comma mask) & Durations */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section
              ref={serviceFormSectionRef}
              className="lg:col-span-4 rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-6 space-y-4 lg:sticky lg:top-20"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                  {editingServiceId ? 'EDITAR SERVIÇO' : 'NOVO SERVIÇO'}
                </p>
                <h2 className="mt-1 font-serif text-[26px] leading-tight font-normal text-[#1E6A68]">
                  {editingServiceId ? 'Atualizar serviço' : 'Cadastrar serviço'}
                </h2>
                <p className="mt-1 text-[13px] text-[#3B6F6D]">
                  O nome, valor e duração definidos aqui aparecem no site e no agendamento.
                </p>
              </div>

              <form onSubmit={handleServiceFormSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="svc-name"
                    className="block text-[12px] font-medium text-[#1E6A68] mb-1"
                  >
                    Nome do serviço *
                  </label>
                  <input
                    ref={svcNameInputRef}
                    id="svc-name"
                    type="text"
                    value={svcName}
                    onChange={(e) => setSvcName(e.target.value)}
                    placeholder="Ex.: Limpeza de Pele CR Seda"
                    required
                    className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="svc-cat"
                      className="block text-[12px] font-medium text-[#1E6A68] mb-1"
                    >
                      Categoria
                    </label>
                    <select
                      id="svc-cat"
                      value={svcCategory}
                      onChange={(e) =>
                        setSvcCategory(e.target.value === 'Corporal' ? 'Corporal' : 'Facial')
                      }
                      className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                    >
                      <option value="Facial">Facial</option>
                      <option value="Corporal">Corporal</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="svc-price"
                        className="block text-[12px] font-medium text-[#1E6A68]"
                      >
                        Valor (€)
                      </label>
                      {svcPriceMask && (
                        <button
                          type="button"
                          onClick={() => setSvcPriceMask('')}
                          className="text-[10.5px] text-[#5B817F] hover:text-[#1E6A68] cursor-pointer"
                        >
                          Limpar
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-medium text-[#5B817F]">
                        €
                      </span>
                      <input
                        id="svc-price"
                        type="text"
                        inputMode="numeric"
                        value={svcPriceMask}
                        onChange={(e) => setSvcPriceMask(formatCurrencyMask(e.target.value))}
                        placeholder="0,00"
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white pl-7 pr-3 py-2 text-[13.5px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
                <p className="-mt-2 text-[11px] text-[#5B817F]">
                  Exibição: <strong>{maskInputToPriceLabel(svcPriceMask)}</strong> (deixe vazio para
                  “Sob consulta”).
                </p>

                <div>
                  <label
                    htmlFor="svc-duration"
                    className="block text-[12px] font-medium text-[#1E6A68] mb-1"
                  >
                    Duração (minutos — use 0 para “Sob avaliação”)
                  </label>
                  <input
                    id="svc-duration"
                    type="number"
                    min={0}
                    max={480}
                    step={5}
                    value={svcDuration}
                    onChange={(e) => setSvcDuration(e.target.value)}
                    className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                  />
                  <p className="mt-1 text-[11.5px] text-[#5B817F]">
                    Exibição no site:{' '}
                    <strong>{formatDurationLabel(Number(svcDuration) || 0)}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#1E6A68] mb-1.5">
                    Foto do serviço (1080 × 1080)
                  </label>
                  <div className="flex items-center gap-3 rounded-[12px] border border-[#CFDCDC] bg-white p-2.5">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border border-[#DCE7E6] bg-[#E8EFEE] flex items-center justify-center">
                      {svcImageUrl ||
                      (editingServiceId && treatmentFallbackById.get(editingServiceId)?.imageUrl) ? (
                        <img
                          src={
                            svcImageUrl ||
                            (editingServiceId
                              ? treatmentFallbackById.get(editingServiceId)?.imageUrl
                              : '')
                          }
                          alt={svcName || 'Prévia do serviço'}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImagePlus className="h-6 w-6 text-[#6D9492]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        ref={svcImageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleServiceImageSelect(e)}
                        className="hidden"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={svcUploadingImage}
                          onClick={() => svcImageInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EFEE] hover:bg-[#DCE7E6] disabled:opacity-60 px-3 py-1.5 text-[12px] font-medium text-[#1E6A68] cursor-pointer transition-colors"
                        >
                          {svcUploadingImage ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {svcUploadingImage
                              ? 'Otimizando…'
                              : svcImageUrl
                                ? 'Trocar foto'
                                : 'Enviar foto'}
                          </span>
                        </button>
                        {svcImageUrl && (
                          <button
                            type="button"
                            onClick={handleRemoveServiceImage}
                            className="inline-flex items-center gap-1 rounded-full border border-[#EBCACA] bg-[#FCEFEF] px-2.5 py-1.5 text-[11.5px] font-medium text-[#8F3131] hover:bg-[#F7DFDF] cursor-pointer transition-colors"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Remover</span>
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-[#5B817F]">
                        A foto é recortada em 1:1 e comprimida automaticamente para carregar rápido.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="svc-notes"
                    className="block text-[12px] font-medium text-[#1E6A68] mb-1"
                  >
                    Resumo curto (aparece no card)
                  </label>
                  <textarea
                    id="svc-notes"
                    rows={2}
                    value={svcNotes}
                    onChange={(e) => setSvcNotes(e.target.value)}
                    placeholder="Ex.: Indolor, natural e segura para gestantes"
                    className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] resize-none focus:border-[#2D9B93] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="svc-description"
                    className="block text-[12px] font-medium text-[#1E6A68] mb-1"
                  >
                    Descrição detalhada (ao clicar em “Ver detalhes”)
                  </label>
                  <textarea
                    id="svc-description"
                    rows={4}
                    maxLength={1200}
                    value={svcDescription}
                    onChange={(e) => setSvcDescription(e.target.value)}
                    placeholder="Explique como funciona o procedimento, benefícios, cuidados antes/depois e para quem é indicado."
                    className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] resize-y focus:border-[#2D9B93] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#5B817F] text-right tabular-nums">
                    {svcDescription.length}/1200 caracteres
                  </p>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-[13px] text-[#1E6A68]">Visível para agendamento</span>
                  <ToggleSwitch
                    checked={svcActive}
                    onChange={() => setSvcActive((v) => !v)}
                    label="Serviço visível no site"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] text-white py-2.5 text-[13.5px] font-medium cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{editingServiceId ? 'Aplicar alteração' : 'Adicionar serviço'}</span>
                  </button>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={resetServiceForm}
                      className="rounded-full border border-[#CFDCDC] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="lg:col-span-8 rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-6 sm:p-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E3ECEB] pb-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                    CATÁLOGO DO SITE
                  </p>
                  <h2 className="mt-1 font-serif text-[28px] leading-tight font-normal text-[#1E6A68]">
                    Serviços, valores e durações
                  </h2>
                  <p className="mt-1 text-[12px] text-[#5B817F]">
                    Use as setinhas ↑ ↓ para escolher a ordem que aparecerá no site e no
                    agendamento.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={sortServicesAlphabetically}
                    disabled={savingServices || services.length < 2}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white hover:bg-[#E8EFEE] disabled:opacity-50 px-3.5 py-1.5 text-[12px] font-medium text-[#1E6A68] cursor-pointer transition-colors"
                  >
                    <ArrowDownAZ className="h-3.5 w-3.5 text-[#2D9B93]" />
                    <span>Ordem alfabética (A–Z)</span>
                  </button>
                  <p className="text-[12.5px] text-[#3B6F6D] tabular-nums">
                    {services.filter((s) => s.active).length} ativos de {services.length}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E3ECEB]">
                {services.map((svc, idx) => {
                    const previewImg = resolveServicePreviewImage(svc);
                    const initials = svc.name
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((w) => w[0].toUpperCase())
                      .join('');
                    return (
                  <article
                    key={svc.id}
                    className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !svc.active ? 'opacity-60' : ''
                    } ${editingServiceId === svc.id ? 'bg-[#F0F7F5] -mx-3 px-3 rounded-[14px]' : ''}`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[12px] border border-[#D2DEDD] bg-[#E8EFEE] flex items-center justify-center">
                        {previewImg ? (
                          <img
                            src={previewImg}
                            alt={svc.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-serif text-[18px] text-[#1E6A68]">
                            {initials || 'CR'}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[15px] font-medium text-[#1E6A68]">{svc.name}</h3>
                          <span className="rounded-full bg-[#E8EFEE] px-2.5 py-0.5 text-[11px] font-medium text-[#3B6F6D]">
                            {svc.category}
                          </span>
                          {!svc.active && (
                            <span className="rounded-full bg-[#FCEFEF] px-2.5 py-0.5 text-[11px] font-medium text-[#8F3131]">
                              Oculto
                            </span>
                          )}
                          {svc.imageUrl && (
                            <span className="rounded-full bg-[#E3F2EF] px-2 py-0.5 text-[10.5px] font-medium text-[#1E6A68]">
                              Foto personalizada
                            </span>
                          )}
                        </div>
                        <p className="text-[13.5px] text-[#275E5C] tabular-nums">
                          <strong>{displayPriceLabel(svc.priceLabel)}</strong> · {svc.durationLabel}
                        </p>
                        {svc.notes && <p className="text-[12.5px] text-[#5B817F] line-clamp-2">{svc.notes}</p>}
                        {svc.description && (
                          <p className="text-[11.5px] text-[#2D9B93]">
                            Com descrição detalhada para o pop-up
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="inline-flex items-center rounded-full border border-[#CFDCDC] bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() => moveService(idx, -1)}
                          disabled={idx === 0 || savingServices}
                          aria-label={`Subir ${svc.name}`}
                          title="Subir na lista"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1E6A68] hover:bg-[#E8EFEE] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveService(idx, 1)}
                          disabled={idx === services.length - 1 || savingServices}
                          aria-label={`Descer ${svc.name}`}
                          title="Descer na lista"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1E6A68] hover:bg-[#E8EFEE] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <ToggleSwitch
                        checked={svc.active}
                        onChange={() => toggleServiceActive(svc.id)}
                        label={`Mostrar ou ocultar ${svc.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => startEditService(svc)}
                        aria-label={`Editar ${svc.name}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#CFDCDC] bg-white px-3 py-1.5 text-[12px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeService(svc.id)}
                        aria-label={`Excluir ${svc.name}`}
                        className="rounded-full p-2 text-[#7A9C9A] hover:bg-[#FCEFEF] hover:text-[#8F3131] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                    );
                  })}
              </div>
            </section>
          </div>
        ) : activeTab === 'bookings' ? (
          <section className="rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-5 sm:p-7 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E3ECEB] pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                  AGENDA DE CLIENTES
                </p>
                <h2 className="mt-1 font-serif text-[28px] leading-tight font-normal text-[#1E6A68]">
                  Agendamentos recebidos
                </h2>
                <p className="mt-1 text-[13.5px] text-[#3B6F6D]">
                  Assim que o cliente agenda, o horário já fica bloqueado no site. O horário só é
                  liberado se você excluir, cancelar ou alterar a data/hora aqui.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded-full bg-[#E8EFEE] border border-[#CFDCDC] p-1">
                  <button
                    type="button"
                    onClick={() => setBookingsView('calendar')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer transition-colors ${
                      bookingsView === 'calendar'
                        ? 'bg-[#1E6A68] text-white'
                        : 'text-[#1E6A68] hover:text-[#2D9B93]'
                    }`}
                  >
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>Calendário</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingsView('list')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer transition-colors ${
                      bookingsView === 'list'
                        ? 'bg-[#1E6A68] text-white'
                        : 'text-[#1E6A68] hover:text-[#2D9B93]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>Lista ({bookings.length})</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => token && void loadAdminData(token)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white px-4 py-2 text-[12.5px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Atualizar</span>
                </button>
              </div>
            </div>

            {/* Editable Closing Message for WhatsApp Booking Summaries */}
            <div className="rounded-[18px] bg-[#F1F6F5] border border-[#D2DEDD] p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3B6F6D] flex items-center gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5 text-[#21A68E]" />
                    <span>WhatsApp do estúdio</span>
                  </p>
                  <p className="text-[12.5px] text-[#466F6D] mt-0.5">
                    Configure o número que recebe e envia as mensagens no site e o texto exibido no
                    final do resumo de agendamento.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSaveWhatsappFooter()}
                  disabled={savingWhatsappFooter}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] disabled:opacity-60 px-4 py-2 text-[12.5px] font-medium text-white cursor-pointer shrink-0 transition-colors"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{savingWhatsappFooter ? 'Salvando…' : 'Salvar WhatsApp'}</span>
                </button>
              </div>
              <div>
                <label
                  htmlFor="admin-whatsapp-phone"
                  className="flex items-center gap-1.5 text-[12px] font-medium text-[#1E6A68] mb-1"
                >
                  <Phone className="h-3.5 w-3.5 text-[#21A68E]" />
                  <span>Celular / WhatsApp (com código do país e DDD)</span>
                </label>
                <input
                  id="admin-whatsapp-phone"
                  type="tel"
                  maxLength={40}
                  value={whatsappPhoneDraft}
                  onChange={(e) => setWhatsappPhoneDraft(e.target.value)}
                  placeholder="+351 935 820 772"
                  className="w-full sm:max-w-[320px] rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2 text-[13.5px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none tabular-nums"
                />
                <p className="mt-1 text-[11px] text-[#5B817F]">
                  Ex.: +351 935 820 772 (Portugal) ou +55 19 99747-4575 (Brasil). Atualizado nos
                  botões do site, no link na bio e nos agendamentos.
                </p>
              </div>
              <div>
                <label
                  htmlFor="admin-whatsapp-footer"
                  className="block text-[12px] font-medium text-[#1E6A68] mb-1"
                >
                  Mensagem final do resumo no WhatsApp
                </label>
                <textarea
                  id="admin-whatsapp-footer"
                  rows={3}
                  maxLength={600}
                  value={whatsappFooterDraft}
                  onChange={(e) => setWhatsappFooterDraft(e.target.value)}
                  placeholder="Ex.: Obrigada pela preferência! Em caso de remarcação, pedimos que avise com pelo menos 24h de antecedência."
                  className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[13.5px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none resize-none"
                />
                <p className="text-[11px] text-[#5B817F] text-right tabular-nums">
                  {whatsappFooterDraft.length}/600 caracteres
                </p>
              </div>
            </div>

            {bookingsView === 'calendar' ? (
              <div className="space-y-4">
                {/* Week navigation toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[#F1F6F5] border border-[#DCE7E6] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWeekStart((prev) => addDays(prev, -7))}
                      aria-label="Semana anterior"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] bg-white text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeekStart(getStartOfWeekSunday(today))}
                      className="rounded-full border border-[#CFDCDC] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      Hoje
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeekStart((prev) => addDays(prev, 7))}
                      aria-label="Próxima semana"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] bg-white text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-[13.5px] font-medium text-[#1E6A68] tabular-nums">
                    {isoToDisplayDate(toIsoDate(weekStart))} —{' '}
                    {isoToDisplayDate(toIsoDate(addDays(weekStart, 6)))}
                  </p>

                  <span className="text-[12px] text-[#3B6F6D] tabular-nums">
                    {weekBookingsTotal}{' '}
                    {weekBookingsTotal === 1 ? 'agendamento na semana' : 'agendamentos na semana'}
                  </span>
                </div>

                {/* 7-column weekly grid matching reference screenshot */}
                <div className="overflow-x-auto pb-1">
                  <div className="min-w-[940px] grid grid-cols-7 rounded-[18px] border border-[#D2DEDD] bg-white overflow-hidden divide-x divide-[#E3ECEB]">
                    {weekDays.map((day) => (
                      <div key={day.iso} className="flex flex-col min-h-[340px]">
                        <div
                          className={`border-b border-[#E3ECEB] px-2.5 py-3 text-center space-y-1.5 ${
                            day.isToday ? 'bg-[#EBF6F4]' : 'bg-[#F8FBFA]'
                          }`}
                        >
                          <p className="text-[11px] font-semibold tracking-[0.1em] text-[#3B6F6D]">
                            {day.label}
                          </p>
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium tabular-nums ${
                              day.isToday
                                ? 'bg-[#1E6A68] border-[#1E6A68] text-white'
                                : 'bg-white border-[#CFDCDC] text-[#1E6A68]'
                            }`}
                          >
                            {day.display}
                          </span>
                          <p className="text-[11px] text-[#5B817F] tabular-nums">
                            {day.bookings.length}{' '}
                            {day.bookings.length === 1 ? 'agendamento' : 'agendamentos'}
                          </p>
                        </div>

                        <div className="flex-1 p-2.5 space-y-2.5 bg-white">
                          {day.bookings.length === 0 ? (
                            <div className="h-full min-h-[210px] flex flex-col items-center justify-center gap-1.5 text-[#9BB3B1]">
                              <Clock className="h-4 w-4 opacity-70" />
                              <span className="text-[11.5px]">Sem agendamentos</span>
                            </div>
                          ) : (
                            day.bookings.map((b) => {
                              const badge = getStatusBadgeInfo(b.status);
                              return (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={() => openBookingModal(b, false)}
                                  className={`w-full text-left rounded-[14px] border-[1.5px] p-3 space-y-2 transition-shadow hover:shadow-md cursor-pointer ${badge.cardBorder}`}
                                >
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] ${badge.pillClass}`}
                                  >
                                    {b.status === 'confirmed' && (
                                      <Check className="h-2.5 w-2.5" />
                                    )}
                                    {badge.label}
                                  </span>

                                  <div className="flex items-center gap-1 text-[12px] font-semibold text-[#1E6A68] tabular-nums">
                                    <Clock className="h-3 w-3 text-[#2D9B93] shrink-0" />
                                    <span>{b.time}</span>
                                    {b.serviceDuration && (
                                      <span className="font-normal text-[#5B817F] truncate">
                                        · {b.serviceDuration}
                                      </span>
                                    )}
                                  </div>

                                  <p className="font-serif text-[16.5px] leading-tight font-semibold text-[#1E6A68] truncate">
                                    {b.fullName}
                                  </p>

                                  <p className="text-[11.5px] leading-snug text-[#3B6F6D] line-clamp-2">
                                    {b.treatmentName}
                                  </p>

                                  <div className="pt-2 border-t border-[#D6E3E2] flex items-center justify-between gap-1">
                                    <span className="text-[12px] font-semibold text-[#1E6A68] tabular-nums truncate">
                                      {displayPriceLabel(b.servicePrice)}
                                    </span>
                                    {b.phone && (
                                      <MessageCircle
                                        className="h-3.5 w-3.5 text-[#21A68E] shrink-0"
                                        aria-label="WhatsApp disponível"
                                      />
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : bookings.length === 0 ? (
              <p className="py-10 text-center text-[14px] text-[#3B6F6D]">
                Ainda não há agendamentos registrados pelo site.
              </p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => {
                  const badge = getStatusBadgeInfo(b.status);
                  const waMessage = `Olá ${b.fullName}! Sobre seu agendamento de ${b.treatmentName} no dia ${isoToDisplayDate(b.date)} às ${b.time}:`;
                  const waHref = buildWhatsAppHref(b.phone, waMessage);

                  return (
                    <article
                      key={b.id}
                      className="rounded-[18px] bg-white border border-[#D2DEDD] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-[#9ECFC8] transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openBookingModal(b, false)}
                            className="text-[16px] font-medium text-[#1E6A68] hover:text-[#2D9B93] cursor-pointer text-left"
                          >
                            {b.fullName}
                          </button>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] ${badge.pillClass}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-[13.5px] text-[#1E6A68] tabular-nums">
                          {isoToDisplayDate(b.date)} às <strong>{b.time}</strong> ·{' '}
                          <strong>{b.treatmentName}</strong> ·{' '}
                          {b.serviceDuration || 'Sob avaliação'} ·{' '}
                          <strong>{displayPriceLabel(b.servicePrice)}</strong>
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#3B6F6D]">
                          <a
                            href={`mailto:${b.email}`}
                            className="inline-flex items-center gap-1 hover:text-[#1E6A68]"
                          >
                            <Mail className="h-3.5 w-3.5 text-[#2D9B93]" />
                            <span>{b.email}</span>
                          </a>
                          {b.phone ? (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#1E6A68] hover:text-[#21A68E] underline decoration-[#9ECFC8] underline-offset-2 tabular-nums"
                            >
                              <Phone className="h-3.5 w-3.5 text-[#21A68E]" />
                              <span>{b.phone}</span>
                              <MessageCircle className="h-3 w-3 text-[#21A68E]" />
                            </a>
                          ) : (
                            <span className="text-[#7A9C9A]">Sem telefone informado</span>
                          )}
                        </div>
                        {b.notes && (
                          <p className="text-[12.5px] text-[#3B6F6D] italic pt-0.5">“{b.notes}”</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openBookingModal(b, true)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#CFDCDC] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Editar / Ver</span>
                        </button>
                        {b.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => void handleStatusChange(b.id, 'confirmed')}
                            className="inline-flex items-center gap-1 rounded-full bg-[#1E6A68] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#2D9B93] cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Confirmar</span>
                          </button>
                        )}
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => void handleStatusChange(b.id, 'cancelled')}
                            className="inline-flex items-center gap-1 rounded-full border border-[#EBCACA] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#8F3131] hover:bg-[#FCEFEF] cursor-pointer"
                          >
                            <span>Cancelar</span>
                          </button>
                        )}
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#9ECFC8] bg-[#EFF8F6] px-3.5 py-1.5 text-[12px] font-medium text-[#1E6A68] hover:bg-[#DFF0EC]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-[#21A68E]" />
                            <span>WhatsApp</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteBooking(b.id)}
                          aria-label="Excluir agendamento"
                          className="rounded-full p-2 text-[#7A9C9A] hover:bg-[#FCEFEF] hover:text-[#8F3131] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : activeTab === 'qrcodes' ? (
          <AdminQrCodesTab showToast={showToast} />
        ) : (
          /* Security Tab */
          <section className="max-w-[560px] rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-6 sm:p-8 space-y-5">
            <div className="border-b border-[#E3ECEB] pb-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                ACESSO E SEGURANÇA
              </p>
              <h2 className="mt-1 font-serif text-[28px] leading-tight font-normal text-[#1E6A68]">
                Alterar senha do painel
              </h2>
              <p className="mt-1 text-[13.5px] text-[#3B6F6D]">
                A nova senha é armazenada de forma encriptada no servidor.
              </p>
            </div>

            {envOverrideActive ? (
              <div className="rounded-[14px] bg-[#FFF8E8] border border-[#EAD4A2] p-4 text-[13.5px] text-[#6E5015]">
                A senha atual está configurada pela variável de ambiente{' '}
                <strong>ADMIN_PASSWORD</strong>. Para alterá-la, atualize o valor em{' '}
                <strong>Settings → Secrets</strong>.
              </div>
            ) : (
              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="pwd-current"
                    className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                  >
                    Senha atual
                  </label>
                  <input
                    id="pwd-current"
                    type={showPwdFields ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    required
                    className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pwd-new"
                    className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                  >
                    Nova senha
                  </label>
                  <input
                    id="pwd-new"
                    type={showPwdFields ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                    className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pwd-confirm"
                    className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                  >
                    Confirmar nova senha
                  </label>
                  <input
                    id="pwd-confirm"
                    type={showPwdFields ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmNewPwd}
                    onChange={(e) => setConfirmNewPwd(e.target.value)}
                    required
                    className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-[13px] text-[#3B6F6D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPwdFields}
                    onChange={(e) => setShowPwdFields(e.target.checked)}
                    className="accent-[#1E6A68]"
                  />
                  <span>Mostrar senhas</span>
                </label>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={pwdSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] disabled:opacity-60 text-white px-6 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{pwdSaving ? 'Salvando…' : 'Atualizar senha'}</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        )}
      </main>

      {/* Booking Details & Edit Popup Modal */}
      <Modal
        open={Boolean(selectedBooking)}
        onClose={closeBookingModal}
        title={isEditingBooking ? 'Editar agendamento' : 'Detalhes do agendamento'}
        size="lg"
      >
        {selectedBooking && (() => {
          const badge = getStatusBadgeInfo(selectedBooking.status);
          const summaryDurationMinutes =
            selectedBooking.selectedServices && selectedBooking.selectedServices.length > 0
              ? selectedBooking.selectedServices.reduce(
                  (acc, s) => acc + Math.max(0, Number(s.durationMinutes) || 0),
                  0,
                )
              : parseDurationLabelToMinutes(selectedBooking.serviceDuration);
          const startMins = timeToMinutes(selectedBooking.time);
          const estimatedEndTime =
            startMins >= 0 && summaryDurationMinutes > 0 && startMins + summaryDurationMinutes < 24 * 60
              ? minutesToTime(startMins + summaryDurationMinutes)
              : undefined;
          const bookingSummaryServices =
            selectedBooking.selectedServices && selectedBooking.selectedServices.length > 0
              ? selectedBooking.selectedServices.map((s) => ({
                  name: s.name,
                  durationLabel: s.durationLabel,
                  priceLabel: s.priceLabel,
                }))
              : [
                  {
                    name: selectedBooking.treatmentName,
                    durationLabel: selectedBooking.serviceDuration || 'Sob avaliação',
                    priceLabel: selectedBooking.servicePrice || 'Sob consulta',
                  },
                ];
          const bookingSummaryText = buildBookingWhatsAppSummary({
            brandName: SITE_META.brandName,
            address: SITE_META.address,
            fullName: selectedBooking.fullName,
            phone: selectedBooking.phone,
            email: selectedBooking.email,
            dateDisplay: isoToDisplayDate(selectedBooking.date),
            time: selectedBooking.time,
            endTime: estimatedEndTime,
            services: bookingSummaryServices,
            durationLabel: selectedBooking.serviceDuration || 'Sob avaliação',
            priceLabel: displayPriceLabel(selectedBooking.servicePrice),
            notes: selectedBooking.notes,
            footerMessage: agenda.whatsappFooterMessage,
          });
          const waHref = buildWhatsAppHref(selectedBooking.phone, bookingSummaryText);
          const handleCopyBookingSummary = async () => {
            try {
              await navigator.clipboard.writeText(bookingSummaryText);
              setCopiedBookingSummary(true);
              window.setTimeout(() => setCopiedBookingSummary(false), 2600);
            } catch {
              showToast('error', 'Não foi possível copiar o resumo.');
            }
          };
          return (
            <div className="p-6 sm:p-8 bg-[#FCFEFD] rounded-[24px] space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E3ECEB] pb-4 pr-10">
                <div className="space-y-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] ${badge.pillClass}`}
                  >
                    {selectedBooking.status === 'confirmed' && <Check className="h-3 w-3" />}
                    {badge.label}
                  </span>
                  <h3 className="font-serif text-[30px] leading-tight text-[#1E6A68]">
                    {selectedBooking.fullName}
                  </h3>
                  <p className="text-[12px] text-[#5B817F] tabular-nums">
                    Criado em {formatDateTimePtBR(selectedBooking.createdAt)}
                  </p>
                </div>

                {!isEditingBooking && (
                  <button
                    type="button"
                    onClick={() => setIsEditingBooking(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white px-4 py-2 text-[12.5px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Editar dados</span>
                  </button>
                )}
              </div>

              {isEditingBooking ? (
                <form onSubmit={handleSaveBookingEdit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Nome completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={editBookName}
                        onChange={(e) => setEditBookName(e.target.value)}
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Status
                      </label>
                      <select
                        value={editBookStatus}
                        onChange={(e) => setEditBookStatus(e.target.value as BookingStatus)}
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                      >
                        <option value="pending">Reservado (bloqueia horário)</option>
                        <option value="confirmed">Confirmado (bloqueia horário)</option>
                        <option value="cancelled">Cancelado (libera horário)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        E-mail *
                      </label>
                      <input
                        type="email"
                        required
                        value={editBookEmail}
                        onChange={(e) => setEditBookEmail(e.target.value)}
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Celular / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={editBookPhone}
                        onChange={(e) => setEditBookPhone(e.target.value)}
                        placeholder="+351 900 000 000"
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Data *
                      </label>
                      <input
                        type="date"
                        required
                        value={editBookDate}
                        onChange={(e) => setEditBookDate(e.target.value)}
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Horário *
                      </label>
                      <input
                        type="time"
                        required
                        value={editBookTime}
                        onChange={(e) => setEditBookTime(e.target.value)}
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                      Serviço / Tratamento
                    </label>
                    <select
                      value={editBookTreatmentId}
                      onChange={(e) => handleEditBookingServiceChange(e.target.value)}
                      className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                    >
                      {!services.some((s) => s.id === 'avaliacao') && (
                        <option value="avaliacao">Avaliação personalizada</option>
                      )}
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.durationLabel} · {displayPriceLabel(s.priceLabel)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Valor (€)
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-medium text-[#5B817F]">
                          €
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editBookPriceMask}
                          onChange={(e) => setEditBookPriceMask(formatCurrencyMask(e.target.value))}
                          placeholder="0,00"
                          className="w-full rounded-[10px] border border-[#CFDCDC] bg-white pl-7 pr-3 py-2 text-[13.5px] text-[#1E6A68] tabular-nums focus:border-[#2D9B93] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                        Duração
                      </label>
                      <input
                        type="text"
                        value={editBookDuration}
                        onChange={(e) => setEditBookDuration(e.target.value)}
                        placeholder="Ex.: 60 min ou 1h"
                        className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#1E6A68] mb-1">
                      Observações
                    </label>
                    <textarea
                      rows={3}
                      value={editBookNotes}
                      onChange={(e) => setEditBookNotes(e.target.value)}
                      className="w-full rounded-[10px] border border-[#CFDCDC] bg-white px-3 py-2 text-[13.5px] text-[#1E6A68] resize-none focus:border-[#2D9B93] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingBooking(false)}
                      className="rounded-full border border-[#CFDCDC] bg-white px-5 py-2.5 text-[13px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                    >
                      Cancelar edição
                    </button>
                    <button
                      type="submit"
                      disabled={bookingSaving}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] disabled:opacity-60 px-6 py-2.5 text-[13px] font-medium text-white cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{bookingSaving ? 'Salvando…' : 'Salvar alterações'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13.5px]">
                    <div className="rounded-[14px] bg-[#F1F6F5] border border-[#DCE7E6] p-4 space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#5B817F]">
                        Data e horário
                      </p>
                      <p className="font-semibold text-[#1E6A68] text-[15px] tabular-nums">
                        {isoToDisplayDate(selectedBooking.date)} às {selectedBooking.time}
                      </p>
                    </div>
                    <div className="rounded-[14px] bg-[#F1F6F5] border border-[#DCE7E6] p-4 space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#5B817F]">
                        Serviço agendado
                      </p>
                      <p className="font-semibold text-[#1E6A68] text-[15px]">
                        {selectedBooking.treatmentName}
                      </p>
                    </div>
                    <div className="rounded-[14px] bg-[#F1F6F5] border border-[#DCE7E6] p-4 space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#5B817F]">
                        Valor / Duração
                      </p>
                      <p className="font-semibold text-[#1E6A68] tabular-nums">
                        {displayPriceLabel(selectedBooking.servicePrice)} ·{' '}
                        <span className="font-normal text-[#3B6F6D]">
                          {selectedBooking.serviceDuration || 'Sob avaliação'}
                        </span>
                      </p>
                    </div>
                    <div className="rounded-[14px] bg-[#F1F6F5] border border-[#DCE7E6] p-4 space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#5B817F]">
                        Contatos do cliente
                      </p>
                      <div className="space-y-1">
                        {selectedBooking.phone ? (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-[#1E6A68] hover:text-[#21A68E] underline decoration-[#9ECFC8] underline-offset-2 tabular-nums"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#21A68E]" />
                            <span>{selectedBooking.phone}</span>
                          </a>
                        ) : (
                          <p className="text-[#7A9C9A] text-[12.5px]">Telefone não informado</p>
                        )}
                        <a
                          href={`mailto:${selectedBooking.email}`}
                          className="flex items-center gap-1.5 text-[#3B6F6D] hover:text-[#1E6A68] break-all"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#2D9B93] shrink-0" />
                          <span>{selectedBooking.email}</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {selectedBooking.notes && (
                    <div className="rounded-[14px] bg-white border border-[#D2DEDD] p-4 space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#5B817F]">
                        Observações do cliente
                      </p>
                      <p className="text-[13.5px] text-[#1E6A68] leading-relaxed">
                        {selectedBooking.notes}
                      </p>
                    </div>
                  )}

                  <div className="rounded-[14px] bg-[#F1F6F5] border border-[#CFDCDC] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3B6F6D]">
                        Cópia do resumo (WhatsApp)
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleCopyBookingSummary()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white px-3 py-1 text-[11.5px] font-medium text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer"
                      >
                        {copiedBookingSummary ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#21A68E]" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copiar resumo</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-[#275E5C] bg-white border border-[#DCE7E6] rounded-[10px] p-3 max-h-[200px] overflow-y-auto">
                      {bookingSummaryText}
                    </pre>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#E3ECEB]">
                    <div className="flex flex-wrap items-center gap-2">
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#21A68E] hover:bg-[#1A8A76] px-4 py-2 text-[12.5px] font-medium text-white transition-colors"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Enviar resumo no WhatsApp</span>
                        </a>
                      )}
                      {selectedBooking.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => void handleStatusChange(selectedBooking.id, 'confirmed')}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] px-4 py-2 text-[12.5px] font-medium text-white cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Confirmar</span>
                        </button>
                      )}
                      {selectedBooking.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => void handleStatusChange(selectedBooking.id, 'cancelled')}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#EBCACA] bg-white hover:bg-[#FCEFEF] px-4 py-2 text-[12.5px] font-medium text-[#8F3131] cursor-pointer"
                        >
                          <span>Cancelar horário</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleDeleteBooking(selectedBooking.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#EBCACA] bg-[#FCEFEF] hover:bg-[#F7DFDF] px-4 py-2 text-[12.5px] font-medium text-[#8F3131] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};
