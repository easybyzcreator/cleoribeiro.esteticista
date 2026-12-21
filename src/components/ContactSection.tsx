import React, {useEffect, useState} from 'react';
import {CheckCircle2, Lock, MessageCircle} from 'lucide-react';
import {SITE_META, TREATMENTS} from '../data/siteContent';
import {useStudioWhatsapp} from '../hooks/useStudioWhatsapp';
import {MediaSlot} from './MediaSlot';

export interface IntakeFormData {
  name: string;
  preferredTreatmentId: string;
  email: string;
  phone: string;
  supportNote: string;
}

interface ContactSectionProps {
  preselectedTreatmentId?: string;
  onSubmissionComplete?: (data: IntakeFormData) => Promise<void> | void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  preselectedTreatmentId = '',
  onSubmissionComplete,
}) => {
  const studioWhatsapp = useStudioWhatsapp();
  const [form, setForm] = useState<IntakeFormData>({
    name: '',
    preferredTreatmentId: preselectedTreatmentId,
    email: '',
    phone: '',
    supportNote: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof IntakeFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedTreatmentId) {
      setForm((prev) => ({...prev, preferredTreatmentId: preselectedTreatmentId}));
      setSubmitted(false);
    }
  }, [preselectedTreatmentId]);

  const validate = () => {
    const nextErrors: Partial<Record<keyof IntakeFormData, string>> = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Por favor, informe o seu nome.';
    }
    const emailValue = form.email.trim();
    if (!emailValue) {
      nextErrors.email = 'Por favor, indique um e-mail.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      nextErrors.email = 'Por favor, indique um e-mail válido.';
    }
    if (form.phone.trim() && form.phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Indique um telefone válido ou deixe em branco.';
    }
    if (!form.supportNote.trim()) {
      nextErrors.supportNote = 'Uma frase breve já ajuda bastante.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      /**
       * Gancho pronto para conectar futuramente a webhook, e-mail ou Firestore.
       */
      if (onSubmissionComplete) {
        await onSubmissionComplete(form);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 420));
      }
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTreatment = TREATMENTS.find((t) => t.id === form.preferredTreatmentId);

  return (
    <section id="contact" className="bg-[#F4F7F6] px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="relative mx-auto max-w-[1400px] rounded-[28px] sm:rounded-[34px] overflow-hidden bg-[#185A58] text-[#F4F7F6]">
        <MediaSlot
          src={SITE_META.contactImageUrl}
          alt="Atendimento personalizado com Cléo Ribeiro no Porto"
          tone="hero"
          variant="scene"
          className="w-full"
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(110deg, rgba(21,78,76,0.92) 0%, rgba(30,106,104,0.74) 48%, rgba(21,78,76,0.84) 100%)',
            }}
          />

          <div className="relative z-10 px-6 sm:px-10 lg:px-16 py-8 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
              {/* Left Copy & Guarantees */}
              <div className="lg:col-span-6">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#BFD3D2]">
                  <span className="text-[#68B8B0] mr-2" aria-hidden="true">·</span>
                  AGENDAMENTOS & AVALIAÇÃO
                </p>
                <h2 className="mt-4 font-serif text-[clamp(2.35rem,4.4vw,3.75rem)] leading-[1.06] tracking-[-0.02em] font-normal text-[#F4F7F6]">
                  Conte-me seu objetivo.{' '}
                  <em className="italic text-[#9AD4CE]">Cuidamos do resto juntas.</em>
                </h2>

                <ul className="mt-8 space-y-3.5 text-[15px] text-[#E3EEEE]">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#68B8B0] shrink-0" aria-hidden="true" />
                    <span>Atendimento pessoal com Cléo Ribeiro</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#68B8B0] shrink-0" aria-hidden="true" />
                    <span>{SITE_META.address}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#68B8B0] shrink-0" aria-hidden="true" />
                    <span>Telefone / WhatsApp: {studioWhatsapp.phoneDisplay}</span>
                  </li>
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={studioWhatsapp.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#F4F7F6]/32 px-5 py-2.5 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#F4F7F6] hover:text-[#1E6A68] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Falar pelo WhatsApp
                  </a>
                </div>

                <div className="mt-9 pt-6 border-t border-[#F4F7F6]/14 flex items-start gap-3 max-w-md text-[13px] leading-relaxed text-[#BFD3D2]">
                  <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#68B8B0]" aria-hidden="true" />
                  <p>
                    Suas informações servem apenas para entrarmos em contato e ajudá-la a
                    escolher o melhor horário e protocolo.
                  </p>
                </div>
              </div>

              {/* Right Frosted Dark Intake Form Card */}
              <div className="lg:col-span-6">
                <div className="rounded-[26px] bg-[#185A58]/64 backdrop-blur-lg border border-[#F4F7F6]/18 p-7 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
                  {submitted ? (
                    <div className="py-10 text-center space-y-4">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F7F6] text-[#1E6A68]">
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-serif text-[32px] leading-tight font-normal text-[#F4F7F6]">
                        Obrigada, {form.name.trim().split(' ')[0]}.
                      </h3>
                      <p className="text-[14.5px] leading-relaxed text-[#CFE0DF] max-w-sm mx-auto">
                        Sua mensagem foi registrada nesta pré-visualização. Entraremos em
                        contato para <span className="text-[#F4F7F6]">{form.email}</span>
                        {selectedTreatment ? ` sobre ${selectedTreatment.name}.` : '.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setForm({
                            name: '',
                            preferredTreatmentId: '',
                            email: '',
                            phone: '',
                            supportNote: '',
                          });
                        }}
                        className="mt-4 inline-flex rounded-full border border-[#F4F7F6]/32 px-6 py-2.5 text-[13px] font-medium text-[#F4F7F6] hover:bg-[#F4F7F6] hover:text-[#1E6A68] transition-colors cursor-pointer"
                      >
                        Enviar outra mensagem
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      <div>
                        <h3 className="font-serif text-[30px] leading-tight font-normal text-[#F4F7F6]">
                          Pedir contato
                        </h3>
                        <p className="mt-1.5 text-[13.5px] text-[#BFD3D2]">
                          Preencha os campos abaixo e responderemos em breve.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                        <div>
                          <label
                            htmlFor="intake-name"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#DCE9E8]"
                          >
                            Nome
                          </label>
                          <input
                            id="intake-name"
                            type="text"
                            autoComplete="name"
                            placeholder="Seu nome"
                            value={form.name}
                            onChange={(e) => {
                              setForm((prev) => ({...prev, name: e.target.value}));
                              if (errors.name) setErrors((prev) => ({...prev, name: undefined}));
                            }}
                            className="mt-2 w-full bg-transparent border-b border-[#F4F7F6]/30 pb-2.5 text-[14.5px] text-[#F4F7F6] placeholder:text-[#BFD3D2]/70 focus:border-[#F4F7F6] focus:outline-none transition-colors"
                          />
                          {errors.name && (
                            <p className="mt-1.5 text-[12px] text-[#9AD4CE]">{errors.name}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="intake-treatment"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#DCE9E8]"
                          >
                            Tratamento de interesse
                          </label>
                          <select
                            id="intake-treatment"
                            value={form.preferredTreatmentId}
                            onChange={(e) =>
                              setForm((prev) => ({...prev, preferredTreatmentId: e.target.value}))
                            }
                            className="mt-2 w-full bg-transparent border-b border-[#F4F7F6]/30 pb-2.5 text-[14.5px] text-[#F4F7F6] focus:border-[#F4F7F6] focus:outline-none transition-colors cursor-pointer"
                          >
                            <option value="" className="bg-[#1E6A68] text-[#F4F7F6]">
                              Avaliação / Sem preferência
                            </option>
                            {[...TREATMENTS]
                              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', {sensitivity: 'base'}))
                              .map((t) => (
                                <option key={t.id} value={t.id} className="bg-[#1E6A68] text-[#F4F7F6]">
                                  {t.name} ({t.category})
                                </option>
                              ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="intake-email"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#DCE9E8]"
                          >
                            E-mail
                          </label>
                          <input
                            id="intake-email"
                            type="email"
                            autoComplete="email"
                            placeholder="nome@email.com"
                            value={form.email}
                            onChange={(e) => {
                              setForm((prev) => ({...prev, email: e.target.value}));
                              if (errors.email) setErrors((prev) => ({...prev, email: undefined}));
                            }}
                            className="mt-2 w-full bg-transparent border-b border-[#F4F7F6]/30 pb-2.5 text-[14.5px] text-[#F4F7F6] placeholder:text-[#BFD3D2]/70 focus:border-[#F4F7F6] focus:outline-none transition-colors"
                          />
                          {errors.email && (
                            <p className="mt-1.5 text-[12px] text-[#9AD4CE]">{errors.email}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="intake-phone"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#DCE9E8]"
                          >
                            Telefone / WhatsApp
                          </label>
                          <input
                            id="intake-phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="Opcional"
                            value={form.phone}
                            onChange={(e) => {
                              setForm((prev) => ({...prev, phone: e.target.value}));
                              if (errors.phone) setErrors((prev) => ({...prev, phone: undefined}));
                            }}
                            className="mt-2 w-full bg-transparent border-b border-[#F4F7F6]/30 pb-2.5 text-[14.5px] text-[#F4F7F6] placeholder:text-[#BFD3D2]/70 focus:border-[#F4F7F6] focus:outline-none transition-colors tabular-nums"
                          />
                          {errors.phone && (
                            <p className="mt-1.5 text-[12px] text-[#9AD4CE]">{errors.phone}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="intake-support"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#DCE9E8]"
                        >
                          O que procura cuidar?
                        </label>
                        <textarea
                          id="intake-support"
                          rows={2}
                          placeholder="ex.: limpeza CR Seda, estrias, drenagem ou formação"
                          value={form.supportNote}
                          onChange={(e) => {
                            setForm((prev) => ({...prev, supportNote: e.target.value}));
                            if (errors.supportNote)
                              setErrors((prev) => ({...prev, supportNote: undefined}));
                          }}
                          className="mt-2 w-full resize-none bg-transparent border-b border-[#F4F7F6]/30 pb-2.5 text-[14.5px] text-[#F4F7F6] placeholder:text-[#BFD3D2]/70 focus:border-[#F4F7F6] focus:outline-none transition-colors"
                        />
                        {errors.supportNote && (
                          <p className="mt-1.5 text-[12px] text-[#9AD4CE]">{errors.supportNote}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 pt-1">
                        <MediaSlot
                          src={SITE_META.owner.imageUrl}
                          alt={SITE_META.owner.name}
                          tone={SITE_META.owner.tone}
                          initials={SITE_META.owner.initials}
                          variant="avatar"
                          className="h-8 w-8 rounded-full shrink-0 border border-[#F4F7F6]/20"
                        />
                        <p className="text-[13px] text-[#DCE9E8]">
                          {SITE_META.owner.note}
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-full bg-[#F4F7F6] py-3.5 text-[14px] font-medium text-[#1E6A68] hover:bg-[#DCE9E8] transition-colors cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
                      >
                        {submitting ? 'Enviando...' : 'Quero agendar / saber mais'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </MediaSlot>
      </div>
    </section>
  );
};
