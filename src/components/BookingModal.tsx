import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import {SITE_META, TREATMENTS} from '../data/siteContent';
import {ApiError, fetchPublicAgenda, submitBooking} from '../lib/agendaApi';
import {
  DEFAULT_SERVICES,
  DEFAULT_STUDIO_WHATSAPP_PHONE,
  buildBookingWhatsAppSummary,
  buildWhatsAppHref,
  createDefaultAgenda,
  displayPriceLabel,
  getSlotsForDate,
  minutesToTime,
  summarizeRange,
  summarizeSelectedServices,
  timeToMinutes,
  toIsoDate,
  type ManagedService,
  type PublicAgendaPayload,
} from '../types/agenda';
import {Modal} from './Modal';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  initialTreatmentId?: string;
}

const WEEKDAYS_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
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

const FALLBACK_AGENDA: PublicAgendaPayload = {
  ...createDefaultAgenda(),
  reservedSlots: {},
  reservedRanges: {},
  services: DEFAULT_SERVICES,
};

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function formatDDMMYYYY(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = String(d.getFullYear());
  return `${day}/${month}/${year}`;
}

function parseDDMMYYYY(raw: string): Date | null {
  const match = raw.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2024 || year > 2100) {
    return null;
  }
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }
  return startOfDay(candidate);
}

function maskDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onClose,
  initialTreatmentId = '',
}) => {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [calendarOpen, setCalendarOpen] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    initialTreatmentId ? [initialTreatmentId] : [],
  );
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [agenda, setAgenda] = useState<PublicAgendaPayload>(FALLBACK_AGENDA);
  const [agendaLoading, setAgendaLoading] = useState(false);
  const [serviceFilter, setServiceFilter] = useState<'Todos' | 'Facial' | 'Corporal'>('Todos');
  const [detailService, setDetailService] = useState<ManagedService | null>(null);
  const submitInFlightRef = useRef(false);

  const loadLiveAgenda = async () => {
    setAgendaLoading(true);
    try {
      const data = await fetchPublicAgenda();
      setAgenda(data);
    } catch {
      // Keep previous or default agenda when offline.
    } finally {
      setAgendaLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setSelectedServiceIds(initialTreatmentId ? [initialTreatmentId] : []);
      setSubmitted(false);
      setSubmitError('');
      setErrors({});
      setDetailService(null);
      setServiceFilter('Todos');
      setCopiedSummary(false);
      void loadLiveAgenda();
    }
  }, [open, initialTreatmentId]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Monday-first index (0 = Mon ... 6 = Sun)
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(viewYear, viewMonth, day));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const treatmentFallbackById = useMemo(
    () => new Map(TREATMENTS.map((t) => [t.id, t])),
    [],
  );

  const resolveServiceImage = (svc: Pick<ManagedService, 'id' | 'imageUrl'>): string =>
    svc.imageUrl ||
    treatmentFallbackById.get(svc.id)?.imageUrl ||
    (svc.id === 'avaliacao' ? SITE_META.owner.imageUrl : '');

  const availableServices: ManagedService[] = useMemo(() => {
    const source = agenda.services && agenda.services.length > 0 ? agenda.services : DEFAULT_SERVICES;
    return [...source];
  }, [agenda.services]);

  const filteredServices: ManagedService[] = useMemo(() => {
    if (serviceFilter === 'Todos') return availableServices;
    return availableServices.filter((s) => s.category === serviceFilter);
  }, [availableServices, serviceFilter]);

  const avaliacaoCard: ManagedService = useMemo(
    () => ({
      id: 'avaliacao',
      name: 'Avaliação personalizada',
      category: 'Facial',
      priceLabel: 'Sob consulta',
      durationMinutes: 0,
      durationLabel: 'Sob avaliação',
      notes: 'Conversamos sobre seus objetivos e indicamos o protocolo ideal.',
      description:
        'Atendimento individualizado com Cléo Ribeiro no Porto para analisar sua pele ou objetivo corporal e montar um plano de tratamento sob medida.',
      imageUrl: SITE_META.owner.imageUrl,
      active: true,
    }),
    [],
  );

  const catalogById = useMemo(() => {
    const map = new Map<string, ManagedService>();
    map.set(avaliacaoCard.id, avaliacaoCard);
    for (const s of availableServices) {
      map.set(s.id, s);
    }
    return map;
  }, [availableServices, avaliacaoCard]);

  const selectedServicesList = useMemo(
    () =>
      selectedServiceIds
        .map((id) => catalogById.get(id))
        .filter((item): item is ManagedService => Boolean(item)),
    [selectedServiceIds, catalogById],
  );

  const selectionSummary = useMemo(
    () => summarizeSelectedServices(selectedServicesList),
    [selectedServicesList],
  );

  const selectedDateInfo = useMemo(() => {
    if (!selectedDate) return null;
    const iso = toIsoDate(selectedDate);
    return getSlotsForDate(
      agenda,
      iso,
      agenda.reservedSlots[iso] || [],
      agenda.reservedRanges?.[iso] || [],
      selectionSummary.totalMinutes,
    );
  }, [selectedDate, agenda, selectionSummary.totalMinutes]);

  const visibleSlots = useMemo(
    () => (selectedDateInfo ? selectedDateInfo.slots : []),
    [selectedDateInfo],
  );

  useEffect(() => {
    if (selectedTime && selectedDate && !visibleSlots.includes(selectedTime)) {
      setSelectedTime('');
    }
  }, [selectedTime, selectedDate, visibleSlots]);

  const selectedEndTime = useMemo(() => {
    if (!selectedTime || selectionSummary.totalMinutes <= 0) return '';
    const startMins = timeToMinutes(selectedTime);
    if (startMins < 0) return '';
    const endMins = startMins + selectionSummary.totalMinutes;
    return endMins < 24 * 60 ? minutesToTime(endMins) : '';
  }, [selectedTime, selectionSummary.totalMinutes]);

  const handleSelectDay = (date: Date) => {
    if (date < today) return;
    const iso = toIsoDate(date);
    const info = getSlotsForDate(
      agenda,
      iso,
      agenda.reservedSlots[iso] || [],
      agenda.reservedRanges?.[iso] || [],
      selectionSummary.totalMinutes,
    );
    if (!info.open) return;
    setSelectedDate(date);
    setDateInput(formatDDMMYYYY(date));
    setSelectedTime((prev) => (info.slots.includes(prev) ? prev : ''));
    setErrors((prev) => ({...prev, date: '', time: ''}));
  };

  const handleManualDateChange = (raw: string) => {
    const masked = maskDateInput(raw);
    setDateInput(masked);
    const parsed = parseDDMMYYYY(masked);
    if (parsed && parsed >= today) {
      const iso = toIsoDate(parsed);
      const info = getSlotsForDate(
        agenda,
        iso,
        agenda.reservedSlots[iso] || [],
        agenda.reservedRanges?.[iso] || [],
        selectionSummary.totalMinutes,
      );
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
      if (info.open) {
        setSelectedDate(parsed);
        setSelectedTime((prev) => (info.slots.includes(prev) ? prev : ''));
        setErrors((prev) => ({...prev, date: '', time: ''}));
      } else {
        setSelectedDate(null);
        setSelectedTime('');
        setErrors((prev) => ({
          ...prev,
          date: 'Não há horários disponíveis neste dia para a duração escolhida. Escolha outra data.',
        }));
      }
    } else {
      setSelectedDate(null);
      setSelectedTime('');
    }
  };

  const toggleServiceSelection = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (errors.treatment) setErrors((p) => ({...p, treatment: ''}));
  };

  const removeServiceSelection = (id: string) => {
    setSelectedServiceIds((prev) => prev.filter((item) => item !== id));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (selectedServicesList.length === 0) {
      next.treatment = 'Selecione pelo menos um tratamento ou avaliação.';
    }
    if (!fullName.trim()) next.fullName = 'Informe o seu nome completo.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Informe um e-mail válido.';
    }
    if (!selectedDate) {
      next.date = 'Escolha uma data disponível (DD/MM/AAAA) no calendário.';
    } else if (selectedDate < today) {
      next.date = 'Escolha uma data igual ou posterior a hoje.';
    } else if (!selectedDateInfo || !selectedDateInfo.open) {
      next.date = 'Não há horários disponíveis nesta data.';
    }
    if (!selectedTime || !visibleSlots.includes(selectedTime)) {
      next.time = 'Selecione um horário disponível.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const isFormReadyToSubmit =
    selectedServicesList.length > 0 &&
    Boolean(fullName.trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    selectedDate !== null &&
    selectedDate >= today &&
    Boolean(selectedDateInfo?.open) &&
    Boolean(selectedTime) &&
    visibleSlots.includes(selectedTime);

  const executeBookingSubmission = async () => {
    if (submitInFlightRef.current || !selectedDate) return;
    submitInFlightRef.current = true;
    setSubmitError('');

    const combinedNames = selectedServicesList.map((s) => s.name).join(' + ');
    const primaryId = selectedServicesList[0]?.id || 'avaliacao';

    setSubmitting(true);
    try {
      const res = await submitBooking({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        date: toIsoDate(selectedDate),
        time: selectedTime,
        treatmentId: primaryId,
        treatmentIds: selectedServicesList.map((s) => s.id),
        treatmentName: combinedNames,
        notes: notes.trim(),
      });
      if (res.reservedSlots || res.reservedRanges) {
        setAgenda((prev) => ({
          ...prev,
          reservedSlots: res.reservedSlots || prev.reservedSlots,
          reservedRanges: res.reservedRanges || prev.reservedRanges,
        }));
      }
      resetForm();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setSubmitError(err.message);
        setSelectedTime('');
        void loadLiveAgenda();
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Não foi possível registrar no servidor. Tente novamente.',
        );
      }
    } finally {
      submitInFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate() || !selectedDate) return;
    await executeBookingSubmission();
  };

  const handleConfirmAndRedirectClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (submitInFlightRef.current || !validate() || !selectedDate) {
      e.preventDefault();
      return;
    }
    // Let the browser natively open the WhatsApp link in target="_blank" while saving the booking immediately.
    void executeBookingSubmission();
  };

  const fullSummaryText = useMemo(
    () =>
      buildBookingWhatsAppSummary({
        brandName: SITE_META.brandName,
        address: SITE_META.address,
        fullName,
        phone,
        email,
        dateDisplay: dateInput,
        time: selectedTime,
        endTime: selectedEndTime || undefined,
        services: selectedServicesList.map((s) => ({
          name: s.name,
          durationLabel: s.durationLabel,
          priceLabel: s.priceLabel,
        })),
        durationLabel: selectionSummary.durationLabel,
        priceLabel: selectionSummary.priceLabel,
        depositLabel: selectionSummary.depositLabel,
        notes,
        footerMessage: agenda.whatsappFooterMessage,
      }),
    [
      fullName,
      phone,
      email,
      dateInput,
      selectedTime,
      selectedEndTime,
      selectedServicesList,
      selectionSummary,
      notes,
      agenda.whatsappFooterMessage,
    ],
  );

  const cleoWhatsappUrl = useMemo(() => {
    const msg = `Olá Cléo! Acabei de registrar meu agendamento no site:\n\n${fullSummaryText}`;
    return buildWhatsAppHref(agenda.whatsappPhone || DEFAULT_STUDIO_WHATSAPP_PHONE, msg);
  }, [fullSummaryText, agenda.whatsappPhone]);

  const clientWhatsappCopyUrl = useMemo(() => {
    if (!phone.trim()) return '';
    return buildWhatsAppHref(phone.trim(), fullSummaryText);
  }, [phone, fullSummaryText]);

  const directWhatsappUrl = clientWhatsappCopyUrl || cleoWhatsappUrl;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(fullSummaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 3000);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setDateInput('');
    setSelectedDate(null);
    setSelectedTime('');
    setSelectedServiceIds([]);
    setNotes('');
    setErrors({});
    setSubmitted(false);
    setDetailService(null);
    setServiceFilter('Todos');
    setCopiedSummary(false);
  };

  return (
    <>
      <Modal open={open} onClose={onClose} title="Agendamento" size="xl">
        <div className="p-3 sm:p-8 lg:p-10 bg-[#FCFEFD] rounded-[20px] sm:rounded-[24px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Left Column: Booking Form */}
            <div className="lg:col-span-8 rounded-[18px] sm:rounded-[22px] bg-[#E8EFEE] p-3.5 sm:p-8 border border-[#D2DEDD]">
              {submitted ? (
                <div className="py-6 sm:py-8 text-center space-y-5">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1E6A68] text-[#F4F7F6] shadow-md">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-serif text-[32px] sm:text-[36px] leading-tight font-normal text-[#1E6A68]">
                      Agendamento registrado, {fullName.trim().split(' ')[0]}.
                    </h3>
                    <p className="text-[14px] leading-relaxed text-[#275E5C] max-w-md mx-auto">
                      Seu horário já ficou reservado na agenda. Abaixo você pode salvar uma cópia
                      completa no seu WhatsApp cadastrado ou enviar diretamente para a Cléo.
                    </p>
                  </div>

                  <div className="mx-auto max-w-lg rounded-[16px] bg-[#FCFEFD] border border-[#CFDCDC] p-5 text-left text-[13.5px] space-y-3 text-[#1E6A68]">
                    <div className="space-y-2 border-b border-[#E3ECEB] pb-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3B6F6D]">
                        Serviços selecionados ({selectedServicesList.length})
                      </p>
                      <ul className="space-y-1.5">
                        {selectedServicesList.map((s) => (
                          <li key={s.id} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3">
                            <span className="font-medium break-words">{s.name}</span>
                            <span className="shrink-0 tabular-nums text-[#3B6F6D] text-[12px] sm:text-[12.5px]">
                              {s.durationLabel} · {displayPriceLabel(s.priceLabel)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5 border-b border-[#E3ECEB] pb-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.08em] text-[#5B817F]">
                            Tempo total
                          </p>
                          <p className="font-semibold tabular-nums">
                            {selectionSummary.durationLabel}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-[0.08em] text-[#5B817F]">
                            Valor total
                          </p>
                          <p className="font-bold text-[15.5px] tabular-nums">
                            {selectionSummary.priceLabel}
                          </p>
                        </div>
                      </div>
                      <div className="rounded-[12px] bg-[#E3F2EF] border border-[#9ECFC8] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                        <span className="font-medium text-[#275E5C]">
                          Sinal para confirmar (50% MB WAY)
                        </span>
                        <span className="font-bold text-[#1E6A68] tabular-nums">
                          {selectionSummary.depositLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between gap-4 border-b border-[#E3ECEB] pb-2">
                      <span className="text-[#3B6F6D]">Data escolhida</span>
                      <span className="font-medium tabular-nums">{dateInput}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#E3ECEB] pb-2">
                      <span className="text-[#3B6F6D]">Horário</span>
                      <span className="font-medium tabular-nums">{selectedTime}</span>
                    </div>
                    {phone.trim() && (
                      <div className="flex justify-between gap-4">
                        <span className="text-[#3B6F6D]">Seu WhatsApp</span>
                        <span className="font-medium tabular-nums">{phone.trim()}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1 max-w-lg mx-auto">
                    {clientWhatsappCopyUrl ? (
                      <a
                        href={clientWhatsappCopyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#21A68E] px-6 py-3 text-[13.5px] font-semibold text-white hover:bg-[#1E6A68] transition-colors w-full shadow-sm"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Receber cópia no meu WhatsApp ({phone.trim()})</span>
                      </a>
                    ) : (
                      <p className="text-[12px] text-[#5B817F]">
                        Dica: informe seu WhatsApp no próximo agendamento para abrir a cópia direta
                        no seu número.
                      </p>
                    )}

                    <a
                      href={cleoWhatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6A68] px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#2D9B93] transition-colors w-full"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Enviar confirmação para a Cléo</span>
                    </a>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleCopySummary()}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white px-5 py-2.5 text-[13px] font-medium text-[#1E6A68] hover:bg-[#F4F7F6] transition-colors cursor-pointer w-full sm:w-auto"
                      >
                        {copiedSummary ? (
                          <>
                            <Check className="h-4 w-4 text-[#21A68E]" aria-hidden="true" />
                            <span>Resumo copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            <span>Copiar resumo</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex items-center justify-center rounded-full border border-[#CFDCDC] bg-white px-5 py-2.5 text-[13px] font-medium text-[#1E6A68] hover:bg-[#F4F7F6] transition-colors cursor-pointer w-full sm:w-auto"
                      >
                        Fazer novo agendamento
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <h3 className="font-serif text-[32px] sm:text-[36px] leading-tight font-normal text-[#1E6A68]">
                      Agendamento
                    </h3>
                    <p className="mt-1.5 text-[14px] text-[#3B6F6D]">
                      Escolha o que deseja, o dia no calendário e o melhor horário.
                    </p>
                    <p className="mt-3 rounded-[12px] bg-[#E3F2EF] border border-[#9ECFC8] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#1E6A68]">
                      <strong className="font-semibold">Sinal de 50% (MB WAY):</strong> para
                      confirmar o agendamento é necessário o pagamento de 50% do valor. O número de
                      telemóvel será enviado junto com a mensagem de confirmação no WhatsApp ao
                      concluir.
                    </p>
                  </div>

                  {/* STEP 1: Multi-service visual selector FIRST */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className="block text-[13px] font-semibold text-[#1E6A68]">
                          1. Escolha os serviços <span className="text-[#2D9B93]">*</span>
                        </label>
                        <p className="text-[11.5px] text-[#5B817F]">
                          Você pode adicionar mais de um serviço — somamos tempo e valor
                          automaticamente.
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-0.5 rounded-full bg-white border border-[#CFDCDC] p-0.5">
                        {(['Todos', 'Facial', 'Corporal'] as const).map((tab) => {
                          const active = serviceFilter === tab;
                          return (
                            <button
                              key={tab}
                              type="button"
                              onClick={() => setServiceFilter(tab)}
                              className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#1E6A68] text-white'
                                  : 'text-[#3B6F6D] hover:text-[#1E6A68]'
                              }`}
                            >
                              {tab}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedServicesList.length > 0 && (
                      <div className="rounded-[14px] bg-[#E3F2EF] border border-[#9ECFC8] p-3.5 space-y-2.5 text-[#1E6A68]">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                          <span className="font-semibold">
                            {selectedServicesList.length}{' '}
                            {selectedServicesList.length === 1
                              ? 'serviço selecionado'
                              : 'serviços selecionados'}
                          </span>
                          <span className="font-semibold tabular-nums">
                            {selectionSummary.priceLabel}
                            <span className="mx-1.5 font-normal text-[#6D9492]">·</span>
                            <span className="font-medium text-[#275E5C]">
                              {selectionSummary.durationLabel}
                            </span>
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedServicesList.map((svc) => (
                            <span
                              key={svc.id}
                              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white border border-[#B5D7D2] pl-3 pr-1.5 py-1 text-[12px] font-medium text-[#1E6A68]"
                            >
                              <span className="truncate">{svc.name}</span>
                              <button
                                type="button"
                                onClick={() => removeServiceSelection(svc.id)}
                                aria-label={`Remover ${svc.name}`}
                                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E8EFEE] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-white transition-colors cursor-pointer"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {filteredServices.map((svc) => {
                        const isSelected = selectedServiceIds.includes(svc.id);
                        const thumbUrl = resolveServiceImage(svc);
                        const fallback = treatmentFallbackById.get(svc.id);
                        const initials = svc.name
                          .split(/\s+/)
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0].toUpperCase())
                          .join('');
                        const summaryText = svc.notes || fallback?.subtitle || '';

                        return (
                          <article
                            key={svc.id}
                            onClick={() => toggleServiceSelection(svc.id)}
                            className={`group rounded-[16px] sm:rounded-[18px] border p-3 sm:p-3.5 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-4 ${
                              isSelected
                                ? 'bg-[#EAF5F3] border-[#1E6A68] shadow-[0_6px_18px_-10px_rgba(30,106,104,0.35)]'
                                : 'bg-white border-[#DCE7E6] hover:border-[#68B8B0] hover:shadow-[0_6px_18px_-12px_rgba(30,106,104,0.22)]'
                            }`}
                          >
                            {/* Top Row (Mobile) / Main Row (Desktop) */}
                            <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDetailService(svc);
                                }}
                                aria-label={`Ver detalhes de ${svc.name}`}
                                className="h-16 w-16 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[12px] sm:rounded-[14px] bg-[#E8EFEE] border border-[#DCE7E6] flex items-center justify-center cursor-pointer"
                              >
                                {thumbUrl ? (
                                  <img
                                    src={thumbUrl}
                                    alt={svc.name}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                  />
                                ) : (
                                  <span className="font-serif text-[20px] sm:text-[22px] text-[#1E6A68]">
                                    {initials || 'CR'}
                                  </span>
                                )}
                              </button>

                              <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-2">
                                  <div className="min-w-0">
                                    <h4 className="font-serif text-[17.5px] sm:text-[21px] leading-[1.15] font-semibold text-[#1E6A68] break-words">
                                      {svc.name}
                                    </h4>
                                    <span className="sm:hidden inline-block mt-0.5 text-[11px] font-medium text-[#5B817F] tabular-nums whitespace-nowrap">
                                      {svc.durationLabel}
                                    </span>
                                    {summaryText && (
                                      <p className="mt-1 text-[12px] sm:text-[12.5px] leading-snug text-[#466F6D] line-clamp-2">
                                        {summaryText}
                                      </p>
                                    )}
                                  </div>
                                  <span className="hidden sm:inline-block shrink-0 text-[11px] font-medium text-[#5B817F] tabular-nums whitespace-nowrap pt-0.5">
                                    {svc.durationLabel}
                                  </span>
                                </div>

                                {/* Desktop Details + Price Row */}
                                <div className="hidden sm:flex mt-2 items-end justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDetailService(svc);
                                    }}
                                    className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D9B93] underline underline-offset-4 hover:text-[#1E6A68] whitespace-nowrap cursor-pointer"
                                  >
                                    Ver detalhes
                                  </button>
                                  <span className="text-[16px] font-bold text-[#1E6A68] tabular-nums whitespace-nowrap">
                                    {displayPriceLabel(svc.priceLabel)}
                                  </span>
                                </div>
                              </div>

                              {/* Mobile/Desktop Toggle Button */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleServiceSelection(svc.id);
                                }}
                                aria-label={
                                  isSelected
                                    ? `Remover ${svc.name}`
                                    : `Adicionar ${svc.name}`
                                }
                                aria-pressed={isSelected}
                                className={`flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer self-center ${
                                  isSelected
                                    ? 'bg-[#2D9B93] text-white shadow-sm'
                                    : 'bg-[#1E6A68] text-white hover:bg-[#2D9B93]'
                                }`}
                              >
                                {isSelected ? (
                                  <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={2.5} aria-hidden="true" />
                                ) : (
                                  <Plus className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.2} aria-hidden="true" />
                                )}
                              </button>
                            </div>

                            {/* Bottom Row (Mobile only): full-width bar so nothing wraps or clips */}
                            <div className="sm:hidden mt-2.5 pt-2 border-t border-[#E6EFEE] flex items-center justify-between gap-2 w-full">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDetailService(svc);
                                }}
                                className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#2D9B93] underline underline-offset-4 hover:text-[#1E6A68] whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Ver detalhes
                              </button>
                              <span className="text-[14.5px] font-bold text-[#1E6A68] tabular-nums whitespace-nowrap shrink-0">
                                {displayPriceLabel(svc.priceLabel)}
                              </span>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {errors.treatment && (
                      <p className="mt-1 text-[12px] text-[#9A3A3A]">{errors.treatment}</p>
                    )}
                  </div>

                  {/* STEP 2: Calendar & Time */}
                  <div className="space-y-4 pt-2 border-t border-[#D2DEDD]">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <label
                        htmlFor="book-date"
                        className="block text-[13px] font-semibold text-[#1E6A68]"
                      >
                        2. Data e horário <span className="text-[#2D9B93]">*</span>
                      </label>
                      <div className="relative w-full sm:w-48">
                        <input
                          id="book-date"
                          type="text"
                          inputMode="numeric"
                          placeholder="DD/MM/AAAA"
                          value={dateInput}
                          onChange={(e) => handleManualDateChange(e.target.value)}
                          onFocus={() => setCalendarOpen(true)}
                          className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2 pr-10 text-[13.5px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none transition-colors tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => setCalendarOpen((v) => !v)}
                          aria-label="Abrir ou fechar calendário"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3B6F6D] hover:text-[#1E6A68] cursor-pointer p-1"
                        >
                          <CalendarIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    {errors.date && (
                      <p className="-mt-2 text-[12px] text-[#9A3A3A]">{errors.date}</p>
                    )}

                    {calendarOpen && (
                      <div className="rounded-[16px] bg-white border border-[#CFDCDC] p-3 sm:p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <button
                            type="button"
                            onClick={handlePrevMonth}
                            disabled={!canGoPrevMonth}
                            aria-label="Mês anterior"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] text-[#1E6A68] hover:bg-[#E8EFEE] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <p className="font-serif text-[20px] font-medium text-[#1E6A68]">
                            {MONTHS_PT[viewMonth]} {viewYear}
                          </p>
                          <button
                            type="button"
                            onClick={handleNextMonth}
                            aria-label="Próximo mês"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-7 gap-1 mb-1 text-center">
                          {WEEKDAYS_PT.map((wd) => (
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
                            if (!cell) {
                              return <span key={`empty-${idx}`} className="h-9" />;
                            }
                            const isPast = cell < today;
                            const iso = toIsoDate(cell);
                            const dayInfo = getSlotsForDate(
                              agenda,
                              iso,
                              agenda.reservedSlots[iso] || [],
                              agenda.reservedRanges?.[iso] || [],
                              selectionSummary.totalMinutes,
                            );
                            const isUnavailable = isPast || !dayInfo.open;
                            const isToday = cell.getTime() === today.getTime();
                            const isSelected =
                              selectedDate !== null && cell.getTime() === selectedDate.getTime();
                            return (
                              <button
                                key={iso}
                                type="button"
                                disabled={isUnavailable}
                                onClick={() => handleSelectDay(cell)}
                                title={
                                  isPast
                                    ? 'Data passada'
                                    : !dayInfo.open
                                      ? 'Sem horários disponíveis'
                                      : `${dayInfo.slots.length} ${dayInfo.slots.length === 1 ? 'horário disponível' : 'horários disponíveis'}`
                                }
                                className={`h-9 rounded-lg text-[13px] tabular-nums transition-colors ${
                                  isSelected
                                    ? 'bg-[#1E6A68] text-[#F4F7F6] font-semibold shadow-sm cursor-pointer'
                                    : isUnavailable
                                      ? 'text-[#B2C6C4] cursor-not-allowed'
                                      : isToday
                                        ? 'border border-[#2D9B93] text-[#1E6A68] font-medium hover:bg-[#E8EFEE] cursor-pointer'
                                        : 'text-[#1E6A68] hover:bg-[#E8EFEE] cursor-pointer'
                                }`}
                              >
                                {cell.getDate()}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-2.5 text-[11.5px] text-[#5B817F]">
                          {agendaLoading
                            ? 'Atualizando disponibilidade…'
                            : 'Apenas os dias com horários livres estão disponíveis para seleção.'}
                        </p>
                      </div>
                    )}

                    {/* Horário disponível */}
                    <div>
                      <label className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#1E6A68] mb-2">
                        <Clock className="h-3.5 w-3.5 text-[#2D9B93]" aria-hidden="true" />
                        <span>
                          Horário disponível{' '}
                          {selectedDate ? `(${formatDDMMYYYY(selectedDate)})` : ''}
                        </span>
                        <span className="text-[#2D9B93]">*</span>
                      </label>
                      {!selectedDate ? (
                        <div className="rounded-[12px] border border-dashed border-[#BFD1CF] bg-white/70 px-4 py-3 text-[13px] text-[#3B6F6D]">
                          Selecione primeiro um dia disponível no calendário acima para ver os
                          horários.
                        </div>
                      ) : visibleSlots.length === 0 ? (
                        <div className="rounded-[12px] border border-[#EBCACA] bg-[#FCEFEF] px-4 py-3 text-[13px] text-[#8F3131]">
                          Não há horários livres neste dia que comportem a duração total escolhida.
                          Escolha outro dia no calendário.
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {visibleSlots.map((slot) => {
                            const active = selectedTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => {
                                  setSelectedTime(slot);
                                  if (errors.time) setErrors((p) => ({...p, time: ''}));
                                }}
                                className={`rounded-xl py-2 text-[13px] font-medium tabular-nums border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#1E6A68] border-[#1E6A68] text-[#F4F7F6] shadow-sm'
                                    : 'bg-white border-[#CFDCDC] text-[#1E6A68] hover:border-[#2D9B93] hover:bg-[#F4F7F6]'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {selectedTime && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[12px] bg-[#E3F2EF] border border-[#9ECFC8] px-3.5 py-2.5 text-[12.5px] text-[#1E6A68]">
                          <Clock className="h-4 w-4 shrink-0 text-[#2D9B93]" aria-hidden="true" />
                          <span>
                            Horário selecionado: <strong className="tabular-nums">{selectedTime}</strong>
                            {' · '}Duração total:{' '}
                            <strong className="tabular-nums">{selectionSummary.durationLabel}</strong>
                            {selectedEndTime && (
                              <>
                                {' · '}término previsto às{' '}
                                <strong className="tabular-nums">{selectedEndTime}</strong>
                              </>
                            )}
                          </span>
                        </div>
                      )}
                      {errors.time && (
                        <p className="mt-1 text-[12px] text-[#9A3A3A]">{errors.time}</p>
                      )}
                    </div>
                  </div>

                  {/* STEP 3: Client Details */}
                  <div className="space-y-4 pt-2 border-t border-[#D2DEDD]">
                    <p className="text-[13px] font-semibold text-[#1E6A68]">
                      3. Seus dados para confirmação
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="book-name"
                          className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                        >
                          Nome completo <span className="text-[#2D9B93]">*</span>
                        </label>
                        <input
                          id="book-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Maria Silva"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((p) => ({...p, fullName: ''}));
                          }}
                          className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none transition-colors"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-[12px] text-[#9A3A3A]">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="book-email"
                          className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                        >
                          E-mail <span className="text-[#2D9B93]">*</span>
                        </label>
                        <input
                          id="book-email"
                          type="email"
                          autoComplete="email"
                          placeholder="maria@email.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((p) => ({...p, email: ''}));
                          }}
                          className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none transition-colors"
                        />
                        {errors.email && (
                          <p className="mt-1 text-[12px] text-[#9A3A3A]">{errors.email}</p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="book-phone"
                          className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                        >
                          Telefone / WhatsApp
                        </label>
                        <input
                          id="book-phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="+351 900 000 000"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none transition-colors tabular-nums"
                        />
                        <p className="mt-1 text-[11px] text-[#5B817F]">
                          Ao clicar em confirmar, seu horário é reservado e o WhatsApp abre direto
                          com a cópia completa do agendamento.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="book-notes"
                        className="block text-[12.5px] font-medium text-[#1E6A68] mb-1.5"
                      >
                        Algo que devamos saber?
                      </label>
                      <textarea
                        id="book-notes"
                        rows={3}
                        placeholder="Gravidez, alergias, dúvidas sobre algum protocolo ou preferência"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[14px] text-[#1E6A68] placeholder:text-[#7A9C9A] focus:border-[#2D9B93] focus:outline-none transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Live Final Summary before Confirm */}
                  {selectedServicesList.length > 0 && (
                    <div className="rounded-[16px] bg-white border border-[#BFD5D1] p-4 space-y-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3B6F6D]">
                        Resumo do seu agendamento
                      </p>
                      <ul className="space-y-1.5 text-[13px] text-[#1E6A68]">
                        {selectedServicesList.map((s) => (
                          <li key={s.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                            <span className="font-medium sm:font-normal break-words">{s.name}</span>
                            <span className="shrink-0 tabular-nums text-[12px] sm:text-[13px] text-[#466F6D]">
                              {s.durationLabel} · {displayPriceLabel(s.priceLabel)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="border-t border-[#E3ECEB] pt-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-3 text-[14px]">
                          <span className="text-[#3B6F6D]">
                            Tempo total:{' '}
                            <strong className="text-[#1E6A68] tabular-nums">
                              {selectionSummary.durationLabel}
                            </strong>
                          </span>
                          <span className="text-[#1E6A68] font-bold text-[16px] tabular-nums">
                            {selectionSummary.priceLabel}
                          </span>
                        </div>
                        <div className="rounded-[12px] bg-[#E3F2EF] border border-[#9ECFC8] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                          <span className="text-[#275E5C] font-medium">
                            Sinal para confirmar (50% MB WAY)
                          </span>
                          <strong className="text-[#1E6A68] font-bold text-[15px] tabular-nums">
                            {selectionSummary.depositLabel}
                          </strong>
                        </div>
                        <p className="text-[11px] text-[#5B817F]">
                          O número MB WAY será enviado na mensagem de confirmação no WhatsApp ao
                          concluir o agendamento.
                        </p>
                      </div>
                    </div>
                  )}

                  {submitError && (
                    <p className="rounded-[12px] bg-[#FCEFEF] border border-[#EBCACA] px-3.5 py-2.5 text-[13px] text-[#8F3131]">
                      {submitError}
                    </p>
                  )}

                  <div className="pt-1">
                    {isFormReadyToSubmit && directWhatsappUrl && !submitting ? (
                      <a
                        href={directWhatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={handleConfirmAndRedirectClick}
                        className="group inline-flex w-full sm:w-auto items-center justify-between gap-4 rounded-full bg-[#21A68E] hover:bg-[#1E6A68] text-[#F4F7F6] pl-6 pr-2 py-2 text-[14px] font-medium transition-colors cursor-pointer shadow-sm"
                      >
                        <span>Confirmar e abrir WhatsApp</span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 group-hover:bg-[#2D9B93] transition-colors">
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </a>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="group inline-flex w-full sm:w-auto items-center justify-between gap-4 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] disabled:opacity-60 text-[#F4F7F6] pl-6 pr-2 py-2 text-[14px] font-medium transition-colors cursor-pointer shadow-sm"
                      >
                        <span>
                          {submitting
                            ? 'Registrando agendamento…'
                            : 'Confirmar e abrir WhatsApp'}
                        </span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2D9B93] group-hover:bg-[#1E6A68] transition-colors">
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Right Column: Contact & Opening Hours Card */}
            <div className="lg:col-span-4 space-y-7 pt-2">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#CFDCDC] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#1E6A68]">
                  <Sparkles className="h-3.5 w-3.5 text-[#2D9B93]" aria-hidden="true" />
                  Fale conosco
                </span>
                <h4 className="mt-4 font-serif text-[30px] leading-[1.12] font-normal text-[#1E6A68]">
                  Vamos encontrar o cuidado ideal para você.
                </h4>
              </div>

              <div className="space-y-3 text-[14px] text-[#275E5C]">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                  Contatos
                </p>
                <a
                  href={SITE_META.phoneHref}
                  className="flex items-center gap-2.5 text-[#1E6A68] hover:text-[#2D9B93] transition-colors tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#2D9B93] shrink-0" aria-hidden="true" />
                  <span>{SITE_META.phoneInternational}</span>
                </a>
                <a
                  href={SITE_META.instagramHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-[#1E6A68] hover:text-[#2D9B93] transition-colors"
                >
                  <Instagram className="h-4 w-4 text-[#2D9B93] shrink-0" aria-hidden="true" />
                  <span>{SITE_META.instagramHandle}</span>
                </a>
                <a
                  href={SITE_META.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2.5 text-[#1E6A68] hover:text-[#2D9B93] transition-colors"
                >
                  <MapPin className="h-4 w-4 text-[#2D9B93] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{SITE_META.address}</span>
                </a>
              </div>

              <div className="rounded-[20px] bg-[#1E6A68] text-[#F4F7F6] p-4 sm:p-5 space-y-3.5">
                <h5 className="font-serif text-[23px] leading-tight font-normal text-[#F4F7F6]">
                  Horários de atendimento
                </h5>
                <div className="divide-y divide-[#3A8783] text-[12px] sm:text-[12.5px]">
                  <div className="py-2.5 flex items-center justify-between gap-2 whitespace-nowrap">
                    <span className="text-[#DCE9E8]">Segunda a Sexta</span>
                    <span className="font-medium tabular-nums">
                      {summarizeRange(agenda, ['1', '2', '3', '4', '5'])}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2 whitespace-nowrap">
                    <span className="text-[#DCE9E8]">Sábado</span>
                    <span className="font-medium tabular-nums">
                      {summarizeRange(agenda, ['6'])}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2 whitespace-nowrap">
                    <span className="text-[#DCE9E8]">Domingo</span>
                    <span className="text-[#9AD4CE] font-medium tabular-nums">
                      {summarizeRange(agenda, ['0'])}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Service Details Popup (stacked above BookingModal) */}
      <Modal
        open={Boolean(detailService)}
        onClose={() => setDetailService(null)}
        title={detailService?.name || 'Detalhes do serviço'}
        size="md"
        zIndexClass="z-[70]"
        closeButtonClassName="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm text-white hover:bg-black/65 transition-colors cursor-pointer"
      >
        {detailService && (() => {
          const photoUrl = resolveServiceImage(detailService);
          const fallback = treatmentFallbackById.get(detailService.id);
          const fullDescription =
            detailService.description?.trim() ||
            fallback?.description ||
            detailService.notes?.trim() ||
            'Entre em contato para mais detalhes sobre este protocolo.';
          const formattedPrice = displayPriceLabel(detailService.priceLabel);
          const isCurrentSelected = selectedServiceIds.includes(detailService.id);

          return (
            <div className="overflow-hidden rounded-[24px] bg-white">
              <div className="relative h-64 sm:h-72 w-full bg-[#1E6A68]">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={detailService.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#1E6A68] to-[#2D9B93]">
                    <Sparkles className="h-12 w-12 text-white/40" aria-hidden="true" />
                  </div>
                )}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(16,44,43,0.12) 0%, rgba(16,44,43,0.08) 45%, rgba(16,44,43,0.82) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                  <h3 className="font-serif text-[30px] sm:text-[34px] leading-[1.08] font-semibold drop-shadow-sm">
                    {detailService.name}
                  </h3>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.1em] text-white/90 tabular-nums">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{detailService.durationLabel}</span>
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3B6F6D]">
                    Sobre este procedimento
                  </p>
                  <p className="text-[14.5px] leading-relaxed text-[#275E5C] whitespace-pre-line">
                    {fullDescription}
                  </p>
                </div>

                <div className="border-t border-[#E3ECEB] pt-5 text-center space-y-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5B817F]">
                    Valor
                  </p>
                  <p className="text-[30px] sm:text-[34px] font-bold tracking-[-0.02em] text-[#1E6A68] tabular-nums">
                    {formattedPrice}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleServiceSelection(detailService.id);
                    setDetailService(null);
                  }}
                  className={`w-full rounded-[16px] py-3.5 px-6 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer shadow-sm ${
                    isCurrentSelected
                      ? 'bg-[#E8EFEE] hover:bg-[#FCEFEF] text-[#1E6A68] hover:text-[#8F3131] border border-[#CFDCDC]'
                      : 'bg-[#1E6A68] hover:bg-[#2D9B93] text-white'
                  }`}
                >
                  {isCurrentSelected
                    ? 'Remover este serviço'
                    : 'Adicionar este serviço'}
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </>
  );
};
