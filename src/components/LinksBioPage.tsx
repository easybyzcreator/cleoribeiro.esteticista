import React, {useState} from 'react';
import {
  ArrowRight,
  ArrowUp,
  Award,
  CalendarCheck,
  Check,
  Clock,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Share2,
  Sparkles,
  Heart,
  Droplets,
} from 'lucide-react';
import {FORMACOES_CONTENT, SITE_META} from '../data/siteContent';
import {useStudioWhatsapp} from '../hooks/useStudioWhatsapp';
import {DEFAULT_STUDIO_WHATSAPP_PHONE, buildWhatsAppHref} from '../types/agenda';

interface LinksBioPageProps {
  onBackToSite: () => void;
  onOpenBooking: () => void;
}

const DEVELOPER_LOGO_URL =
  'https://raw.githubusercontent.com/easybyzcreator/imagens/a822af722593d761f73f3ffef06eaf3dfe3ba627/logo%20easy%20byz%20-%20fundo%20transparente.png';

const PILLARS = [
  {
    title: 'Método CR Seda',
    description: 'Limpeza profunda sem dor, sem aparelhos e com produtos naturais — segura inclusive para gestantes.',
    Icon: Sparkles,
  },
  {
    title: 'Perfect Stril',
    description: 'Tratamento para estrias com melhora visível de até 90% na aparência desde as primeiras sessões.',
    Icon: Heart,
  },
  {
    title: 'Drenagem RF',
    description: 'Drenagem linfática com método Renata França, com resultados perceptíveis já na primeira sessão.',
    Icon: Droplets,
  },
  {
    title: 'Formação',
    description: 'Mais de 10 anos formando profissionais de estética com excelência técnica e visão prática.',
    Icon: Award,
  },
];

export const LinksBioPage: React.FC<LinksBioPageProps> = ({
  onBackToSite,
  onOpenBooking,
}) => {
  const studioWhatsapp = useStudioWhatsapp();
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/#/links`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${SITE_META.brandName} · ${SITE_META.roleTitle}`,
          text: `${SITE_META.tagline} — ${SITE_META.addressShort}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unavailable; fallback to clipboard below.
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      window.setTimeout(() => setShared(false), 2600);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  };

  const scrollToTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const quickActions = [
    {
      label: 'Instagram',
      href: SITE_META.instagramHref,
      Icon: Instagram,
      external: true,
    },
    {
      label: 'WhatsApp',
      href: studioWhatsapp.whatsappHref,
      Icon: MessageCircle,
      external: true,
    },
    {
      label: 'Telefone',
      href: studioWhatsapp.phoneHref,
      Icon: Phone,
      external: false,
    },
    {
      label: 'Localização',
      href: SITE_META.googleMapsUrl,
      Icon: MapPin,
      external: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#E8EFEE] text-[#1E6A68] py-0 sm:py-8 px-0 sm:px-4">
      <div className="mx-auto w-full max-w-[460px] bg-[#FCFEFD] sm:rounded-[32px] shadow-[0_24px_60px_-24px_rgba(21,78,76,0.28)] border-x sm:border border-[#D2DEDD] overflow-hidden">
        {/* Top Sheet */}
        <div className="p-3.5 sm:p-4 space-y-5">
          {/* Hero Card */}
          <section className="relative rounded-[24px] overflow-hidden aspect-[2/3] min-h-[540px] sm:min-h-[620px] flex flex-col justify-between p-5 sm:p-6 bg-[#154E4C] text-[#F4F7F6]">
            <img
              src={SITE_META.heroImageUrl}
              alt={`${SITE_META.brandName} — ${SITE_META.roleTitle}`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-top scale-[1.08] translate-x-[4%]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(21,78,76,0.52) 0%, rgba(30,106,104,0.34) 30%, rgba(30,106,104,0.38) 56%, rgba(14,50,48,0.86) 80%, #154E4C 100%)',
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 34%, rgba(30,106,104,0.16) 0%, rgba(21,78,76,0.34) 100%)',
              }}
            />

            {/* Top Bar inside Hero: "Ver site" on left, "Porto · PT" + logo directly below on right */}
            <div className="relative z-10 flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#154E4C]/75 hover:bg-[#1E6A68] backdrop-blur-sm border border-[#F4F7F6]/30 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] uppercase text-[#F4F7F6] transition-colors cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver site</span>
              </button>
              <div className="flex flex-col items-end gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#154E4C]/70 backdrop-blur-sm border border-[#F4F7F6]/25 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#F4F7F6]">
                  Porto · PT
                </span>
                <span className="h-16 w-16 rounded-full bg-white shadow-lg border-2 border-[#F4F7F6]/85 overflow-hidden flex items-center justify-center">
                  <img
                    src={SITE_META.logoUrl}
                    alt={SITE_META.brandName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain scale-[1.12]"
                  />
                </span>
              </div>
            </div>

            {/* Bottom Centered Headline (all text sits cleanly below her chin) */}
            <div className="relative z-10 text-center flex flex-col items-center pb-1">
              <h1 className="font-serif text-[40px] sm:text-[44px] leading-[1.02] font-normal text-[#F4F7F6] drop-shadow-sm">
                {SITE_META.brandName}
              </h1>
              <p className="mt-1.5 text-[12px] font-medium uppercase tracking-[0.16em] text-[#BFE5E0]">
                Estética Facial &amp; Corporal
              </p>
              <p className="mt-2.5 max-w-[300px] text-[13.5px] leading-relaxed text-[#E9F3F2]">
                {SITE_META.tagline}. <em className="italic text-[#BFE5E0]">{SITE_META.slogan}.</em>
              </p>
            </div>
          </section>

          {/* Primary Booking CTA */}
          <div className="px-2 space-y-4">
            <button
              type="button"
              onClick={onOpenBooking}
              className="group w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] text-[#F4F7F6] px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] shadow-[0_12px_28px_-14px_rgba(30,106,104,0.65)] transition-colors cursor-pointer"
            >
              <span>Agendar agora</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            {/* Circular Quick Action Row */}
            <div className="flex items-center justify-center gap-2.5">
              {quickActions.map(({label, href, Icon, external}) => (
                <a
                  key={label}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#D2DEDD] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-white hover:border-[#1E6A68] transition-colors shadow-sm"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
              <button
                type="button"
                onClick={onBackToSite}
                aria-label="Abrir site completo"
                title="Site completo"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#D2DEDD] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-white hover:border-[#1E6A68] transition-colors shadow-sm cursor-pointer"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                aria-label="Compartilhar página de links"
                title="Compartilhar"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#D2DEDD] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-white hover:border-[#1E6A68] transition-colors shadow-sm cursor-pointer"
              >
                {shared ? (
                  <Check className="h-4 w-4 text-[#21A68E]" aria-hidden="true" />
                ) : (
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {shared && (
              <p className="text-center text-[11.5px] font-medium text-[#21A68E]">
                Link da bio copiado para a área de transferência!
              </p>
            )}
          </div>
        </div>

        {/* About Section with Quote Box */}
        <section className="px-6 py-7 border-t border-[#E6EFEE] space-y-5 text-center">
          <div className="space-y-1.5">
            <h2 className="font-serif text-[34px] leading-none font-normal text-[#1E6A68]">
              Sobre Cléo Ribeiro
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D9B93]">
              Cuidado individualizado · Porto
            </p>
          </div>

          <div className="rounded-[20px] bg-[#EFF5F4] border border-[#D2DEDD] px-5 py-5 space-y-2.5">
            <Quote
              className="h-5 w-5 mx-auto text-[#2D9B93]"
              aria-hidden="true"
            />
            <p className="font-serif italic text-[19px] leading-[1.35] text-[#1E6A68]">
              “Cada pele conta uma história única. Minha missão é devolver saúde,
              leveza e autoestima com protocolos seguros e acolhedores.”
            </p>
          </div>

          <p className="text-[13.5px] leading-relaxed text-[#3B6F6D]">
            Com mais de <strong className="font-medium text-[#1E6A68]">20 anos de experiência</strong>{' '}
            em estética facial e corporal e{' '}
            <strong className="font-medium text-[#1E6A68]">10 anos como formadora</strong>, Cléo
            Ribeiro realiza pessoalmente cada atendimento e acompanhamento no coração do Porto.
          </p>
        </section>

        {/* 2x2 Pillars Grid */}
        <section className="px-5 py-7 border-t border-[#E6EFEE] space-y-5">
          <div className="text-center space-y-1">
            <h2 className="font-serif text-[32px] leading-none font-normal text-[#1E6A68]">
              Nossos Pilares
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D9B93]">
              Especialidades em destaque
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {PILLARS.map(({title, description, Icon}) => (
              <div
                key={title}
                className="rounded-[18px] bg-[#F4F7F6] border border-[#DCE7E6] p-4 text-center space-y-2"
              >
                <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#D2DEDD] text-[#2D9B93]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-[19px] leading-tight font-semibold text-[#1E6A68]">
                  {title}
                </h3>
                <p className="text-[11.5px] leading-snug text-[#466F6D]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Formações Section */}
        <section className="px-5 py-7 border-t border-[#E6EFEE] space-y-5">
          <div className="text-center space-y-1">
            <h2 className="font-serif text-[32px] leading-none font-normal text-[#1E6A68]">
              Formações
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D9B93]">
              Aulas individuais · Porto
            </p>
          </div>

          <div className="relative rounded-[20px] overflow-hidden w-full aspect-[3/4] bg-[#154E4C] border border-[#D2DEDD]">
            <img
              src={FORMACOES_CONTENT.imageUrl}
              alt="Formação presencial com Cléo Ribeiro"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, transparent 58%, rgba(14,50,48,0.84) 100%)',
              }}
            />
            <div className="absolute inset-x-4 bottom-4 text-[#F4F7F6] space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#BFE5E0]">
                <CalendarCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{FORMACOES_CONTENT.scheduleNote}</span>
              </p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-[#DCE9E8]">
                <Award className="h-3.5 w-3.5 shrink-0 text-[#9AD4CE]" aria-hidden="true" />
                <span>Formadora certificada — CCP</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {FORMACOES_CONTENT.items.map((item) => {
              const targetPhone = studioWhatsapp.phoneDisplay || DEFAULT_STUDIO_WHATSAPP_PHONE;
              const waMsg = `Olá Cléo! Estava no Instagram e tenho interesse na ${item.title}. Poderia me passar mais informações sobre valores e marcação?`;
              const waHref = buildWhatsAppHref(targetPhone, waMsg);

              return (
                <article
                  key={item.id}
                  className="rounded-[18px] bg-[#F4F7F6] border border-[#DCE7E6] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#2D9B93]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{item.duration}</span>
                    </span>
                    <span className="text-[#5B817F]">Individual</span>
                  </div>
                  <h3 className="font-serif text-[21px] leading-tight font-semibold text-[#1E6A68]">
                    {item.title}
                  </h3>
                  <p className="text-[12.5px] leading-relaxed text-[#3B6F6D]">
                    {item.description}
                  </p>
                  <ul className="space-y-1 text-[11.5px] text-[#1E6A68] pt-1">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#21A68E] mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E6A68] hover:bg-[#21A68E] text-white px-4 py-2.5 text-[12.5px] font-semibold transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Tenho interesse</span>
                  </a>
                </article>
              );
            })}
          </div>

          <p className="text-center text-[11.5px] leading-relaxed text-[#5B817F]">
            {FORMACOES_CONTENT.footnote}
          </p>
        </section>

        {/* Secondary CTA Card */}
        <section className="px-5 pb-7">
          <div className="rounded-[22px] bg-[#EFF5F4] border border-[#D2DEDD] p-5 text-center space-y-3.5">
            <p className="font-serif text-[23px] leading-tight text-[#1E6A68]">
              Quer conhecer todos os tratamentos e valores?
            </p>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#21A68E] hover:bg-[#1E6A68] text-white px-5 py-3 text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <span>Acesse nosso site</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Owner Portrait Feature Card */}
        <section className="px-5 pb-7">
          <div className="relative rounded-[22px] overflow-hidden w-full aspect-[3/4] bg-gradient-to-r from-[#928C89] to-[#9C9793] border border-[#D2DEDD]">
            <img
              src={SITE_META.owner.imageUrl}
              alt={SITE_META.owner.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,58,56,0) 56%, rgba(14,50,48,0.88) 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0 p-5 text-[#F4F7F6]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#BFE5E0]">
                Esteticista &amp; Formadora
              </p>
              <p className="font-serif text-[30px] leading-tight font-normal mt-0.5">
                {SITE_META.owner.name}
              </p>
              <p className="text-[12.5px] text-[#DCE9E8] mt-1">
                {SITE_META.addressShort}
              </p>
            </div>
          </div>
        </section>

        {/* Mini-site Footer */}
        <footer className="bg-[#154E4C] text-[#F4F7F6] px-6 pt-8 pb-7 text-center space-y-6">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Voltar ao topo"
            className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#3A8783] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#DCE9E8] hover:bg-[#1E6A68] transition-colors cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Topo</span>
          </button>

          <div className="flex items-center justify-center gap-3">
            {quickActions.map(({label, href, Icon, external}) => (
              <a
                key={`footer-${label}`}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                aria-label={label}
                title={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3A8783] text-[#DCE9E8] hover:bg-[#F4F7F6] hover:text-[#154E4C] transition-colors"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
            <button
              type="button"
              onClick={onBackToSite}
              aria-label="Abrir site completo"
              title="Site completo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3A8783] text-[#DCE9E8] hover:bg-[#F4F7F6] hover:text-[#154E4C] transition-colors cursor-pointer"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="pt-5 border-t border-[#2E7370] flex flex-col items-center gap-3">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#BFD3D2]">
              DESENVOLVIDO POR
            </p>
            <a
              href="https://www.easybyzcreator.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Easy Byz Creator — abrir site"
              className="inline-flex items-center justify-center opacity-95 hover:opacity-100 transition-opacity"
            >
              <span
                role="img"
                aria-label="Easy Byz Creator"
                className="block h-20 w-[200px] bg-[#BFD3D2]"
                style={{
                  WebkitMaskImage: `url("${DEVELOPER_LOGO_URL}")`,
                  maskImage: `url("${DEVELOPER_LOGO_URL}")`,
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                }}
              />
            </a>
          </div>

          <p className="text-[11.5px] leading-relaxed text-[#BFD3D2]">
            © 2026 Cléo Ribeiro · Estética Facial e Corporal
            <br />
            Porto, Portugal.
          </p>
        </footer>
      </div>
    </div>
  );
};
