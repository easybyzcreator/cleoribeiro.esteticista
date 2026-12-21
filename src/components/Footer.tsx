import React, {useState} from 'react';
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import {FOOTER_LINKS, SITE_META} from '../data/siteContent';
import {useStudioWhatsapp} from '../hooks/useStudioWhatsapp';
import {LogoMark} from './LogoMark';
import {PWAInstallButton} from './PWAInstallButton';

export const Footer: React.FC = () => {
  const studioWhatsapp = useStudioWhatsapp();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Por favor, indique um e-mail válido.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  const socials = [
    {label: 'Instagram', href: SITE_META.instagramHref, Icon: Instagram, external: true},
    {label: 'WhatsApp', href: studioWhatsapp.whatsappHref, Icon: MessageCircle, external: true},
    {label: 'Telefone', href: studioWhatsapp.phoneHref, Icon: Phone, external: false},
  ];

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const embedMapSrc = mapsApiKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({
        key: mapsApiKey,
        q: SITE_META.mapsQuery,
        zoom: '16',
        language: 'pt',
        region: 'PT',
      }).toString()}`
    : `https://maps.google.com/maps?${new URLSearchParams({
        q: SITE_META.mapsQuery,
        z: '16',
        hl: 'pt',
        output: 'embed',
      }).toString()}`;

  return (
    <footer className="bg-[#1E6A68] text-[#F4F7F6] pt-10 sm:pt-24 pb-8 sm:pb-10">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Top Row: Official Logo & Tagline + Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#3A8783]">
          <div className="lg:col-span-6">
            <a href="#top" aria-label="Cléo Ribeiro — início" className="inline-flex items-center gap-4">
              <LogoMark variant="light" />
              <span className="font-serif text-[28px] leading-none font-normal text-[#F4F7F6]">
                {SITE_META.brandName}
              </span>
            </a>
            <h2 className="mt-7 font-serif text-[clamp(2.2rem,3.6vw,3.15rem)] leading-[1.08] font-normal text-[#F4F7F6]">
              {SITE_META.tagline},
              <br />
              <em className="italic text-[#9AD4CE]">{SITE_META.slogan}.</em>
            </h2>

            <div className="mt-8 flex items-center gap-3">
              {socials.map(({label, href, Icon, external}) => (
                <a
                  key={label}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3A8783] text-[#DCE9E8] hover:bg-[#F4F7F6] hover:text-[#1E6A68] hover:border-[#F4F7F6] transition-colors"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8 text-[14.5px]">
            <div className="sm:col-span-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
                Visitar
              </p>
              <p className="mt-2 text-[#F4F7F6]">{SITE_META.address}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
                Telefone / WhatsApp
              </p>
              <a
                href={SITE_META.phoneHref}
                className="mt-2 inline-block text-[#F4F7F6] tabular-nums hover:text-[#68B8B0] transition-colors"
              >
                {SITE_META.phoneInternational}
              </a>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
                Instagram
              </p>
              <a
                href={SITE_META.instagramHref}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-[#F4F7F6] hover:text-[#68B8B0] transition-colors"
              >
                {SITE_META.instagramHandle}
              </a>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
                Atendimento
              </p>
              <p className="mt-2 text-[#F4F7F6]">{SITE_META.hours}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
                Experiência
              </p>
              <p className="mt-2 text-[#F4F7F6]">+20 anos em estética · +10 como formadora</p>
            </div>
          </div>
        </div>

        {/* Middle Row: Columns + Newsletter */}
        <div className="py-14 grid grid-cols-2 md:grid-cols-12 gap-10">
          <div className="md:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
              Espaço
            </p>
            <ul className="mt-5 space-y-3 text-[14px] text-[#DCE9E8]">
              {FOOTER_LINKS.practice.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="hover:text-[#68B8B0] transition-colors">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
              Serviços
            </p>
            <ul className="mt-5 space-y-3 text-[14px] text-[#DCE9E8]">
              {FOOTER_LINKS.services.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="hover:text-[#68B8B0] transition-colors">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
              Ligações
            </p>
            <ul className="mt-5 space-y-3 text-[14px] text-[#DCE9E8]">
              {FOOTER_LINKS.legal.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="hover:text-[#68B8B0] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8C4C2]">
              Novidades e dicas
            </p>
            <p className="mt-5 text-[14px] leading-relaxed text-[#CFE0DF]">
              Receba novidades sobre cuidados da pele, protocolos e formações.
            </p>

            {subscribed ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#3A8783] bg-[#227471] px-4 py-2.5 text-[13px] text-[#F4F7F6]">
                <Check className="h-4 w-4 text-[#68B8B0]" aria-hidden="true" />
                <span>Obrigada por subscrever.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="mt-5">
                <div className="flex items-center rounded-full border border-[#3A8783] bg-[#185A58] p-1.5 pl-5 focus-within:border-[#9AD4CE] transition-colors">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Endereço de e-mail
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    placeholder="O seu e-mail"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    className="min-w-0 flex-1 bg-transparent text-[14px] text-[#F4F7F6] placeholder:text-[#BFD3D2]/75 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscrever novidades"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F7F6] text-[#1E6A68] hover:bg-[#DCE9E8] transition-colors cursor-pointer"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {error && <p className="mt-2 text-[12px] text-[#9AD4CE] pl-4">{error}</p>}
              </form>
            )}

            <div className="mt-6">
              <PWAInstallButton variant="light" />
            </div>
          </div>
        </div>

        {/* Compact Google Maps Card */}
        <div className="mb-10">
          <div className="relative h-[240px] sm:h-[260px] w-full rounded-[20px] overflow-hidden border border-[#3A8783] shadow-[0_14px_40px_rgba(14,56,54,0.32)] bg-[#E8EFEE]">
            {embedMapSrc ? (
              <iframe
                title="Mapa da localização de Cléo Ribeiro no Porto"
                src={embedMapSrc}
                width="100%"
                height="100%"
                loading="lazy"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : (
              <a
                href={SITE_META.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DCE9E8] via-[#C3DCD9] to-[#9AD4CE] text-[#1E6A68] hover:opacity-95 transition-opacity"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-[14px] font-medium shadow-md">
                  <MapPin className="h-4 w-4 text-[#2D9B93]" aria-hidden="true" />
                  Abrir localização no Google Maps
                </span>
              </a>
            )}

            {/* Floating Place Card (inspired by reference) */}
            <div className="absolute left-3 top-3 sm:left-4 sm:top-4 z-10 w-[calc(100%-24px)] max-w-[290px] rounded-[14px] bg-white/96 backdrop-blur-sm text-[#1E6A68] p-4 shadow-[0_8px_24px_rgba(14,56,54,0.22)] border border-[#CFDCDC]/90">
              <p className="font-serif text-[20px] leading-tight font-medium text-[#1E6A68]">
                {SITE_META.brandName}
              </p>
              <p className="mt-1 text-[12.5px] leading-snug text-[#3B6F6D]">
                {SITE_META.address}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <a
                  href={SITE_META.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] text-[#F4F7F6] px-3.5 py-2 text-[12px] font-medium transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Abrir no Google Maps
                </a>
                <a
                  href={SITE_META.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Como chegar no Google Maps"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CFDCDC] bg-[#F4F7F6] text-[#1E6A68] hover:bg-[#E8EFEE] transition-colors shrink-0"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Developer Credit Bar */}
        <div className="py-8 border-t border-[#3A8783] flex flex-col items-center justify-center gap-3 text-center">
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
              className="block h-[88px] sm:h-[96px] w-[220px] sm:w-[240px] bg-[#BFD3D2]"
              style={{
                WebkitMaskImage:
                  'url("https://raw.githubusercontent.com/easybyzcreator/imagens/a822af722593d761f73f3ffef06eaf3dfe3ba627/logo%20easy%20byz%20-%20fundo%20transparente.png")',
                maskImage:
                  'url("https://raw.githubusercontent.com/easybyzcreator/imagens/a822af722593d761f73f3ffef06eaf3dfe3ba627/logo%20easy%20byz%20-%20fundo%20transparente.png")',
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

        {/* Bottom Copyright Line */}
        <div className="pt-6 border-t border-[#3A8783]/70 text-center">
          <p className="text-[12.5px] leading-relaxed text-[#BFD3D2]">
            © 2026 Cléo Ribeiro · Estética Facial e Corporal
            <br />
            Porto, Portugal.
          </p>
        </div>
      </div>
    </footer>
  );
};
