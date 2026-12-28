import {useEffect, useState} from 'react';
import {ArrowRight, Clock} from 'lucide-react';
import {AdminPage} from './components/AdminPage';
import {BookingModal} from './components/BookingModal';
import {ConcernsSection} from './components/ConcernsSection';
import {ContactSection} from './components/ContactSection';
import {ExpectSection} from './components/ExpectSection';
import {FaqSection} from './components/FaqSection';
import {FeesSection} from './components/FeesSection';
import {Footer} from './components/Footer';
import {FormacoesSection} from './components/FormacoesSection';
import {HeroSection} from './components/HeroSection';
import {HowItStartsSection} from './components/HowItStartsSection';
import {JournalSection} from './components/JournalSection';
import {LinksBioPage} from './components/LinksBioPage';
import {MediaSlot} from './components/MediaSlot';
import {MethodsSection} from './components/MethodsSection';
import {Modal} from './components/Modal';
import {Navbar} from './components/Navbar';
import {OfflineIndicator} from './components/OfflineIndicator';
import {ServicesSection} from './components/ServicesSection';
import {TherapistsSection} from './components/TherapistsSection';
import {VoicesSection} from './components/VoicesSection';
import {
  JOURNAL_ARTICLES,
  SITE_META,
  type ConcernItem,
  type JournalArticle,
  type ServiceCategoryCard,
  type TreatmentItem,
  type VoiceCard,
} from './data/siteContent';
import {fetchPublicAgenda} from './lib/agendaApi';
import type {ManagedService} from './types/agenda';

export default function App() {
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentItem | null>(null);
  const [selectedConcern, setSelectedConcern] = useState<ConcernItem | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceCategoryCard | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);
  const [showAllArticlesModal, setShowAllArticlesModal] = useState(false);
  const [selectedVoiceCard, setSelectedVoiceCard] = useState<VoiceCard | null>(null);
  const [preselectedTreatmentId, setPreselectedTreatmentId] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTreatmentId, setBookingTreatmentId] = useState('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [liveServices, setLiveServices] = useState<ManagedService[] | undefined>(undefined);
  const [activeRoute, setActiveRoute] = useState<'home' | 'admin' | 'links'>(() => {
    if (typeof window === 'undefined') return 'home';
    if (window.location.hash.startsWith('#/admin')) return 'admin';
    if (window.location.hash.startsWith('#/links')) return 'links';
    return 'home';
  });

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/admin')) setActiveRoute('admin');
      else if (hash.startsWith('#/links')) setActiveRoute('links');
      else setActiveRoute('home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (activeRoute !== 'home') return;
    let active = true;
    fetchPublicAgenda()
      .then((data) => {
        if (active && Array.isArray(data.services)) {
          setLiveServices(data.services);
        }
      })
      .catch(() => {
        // Keep static defaults when offline.
      });
    return () => {
      active = false;
    };
  }, [activeRoute]);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const exitToHome = () => {
    window.location.hash = '';
    setActiveRoute('home');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  if (activeRoute === 'admin') {
    return <AdminPage onBackToSite={exitToHome} />;
  }

  if (activeRoute === 'links') {
    return (
      <>
        <LinksBioPage
          onBackToSite={exitToHome}
          onOpenBooking={() => {
            setBookingTreatmentId('');
            setBookingOpen(true);
          }}
        />
        <BookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          initialTreatmentId={bookingTreatmentId}
        />
      </>
    );
  }

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const openBookingModal = (treatmentId = '') => {
    setBookingTreatmentId(treatmentId);
    setSelectedTreatment(null);
    setSelectedVoiceCard(null);
    setSelectedService(null);
    setSelectedConcern(null);
    setBookingOpen(true);
  };

  const handleRequestWithTreatment = (treatmentId: string) => {
    setPreselectedTreatmentId(treatmentId);
    openBookingModal(treatmentId);
  };

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-[#1E6A68]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar onTalkToUs={() => openBookingModal('')} />

      <main>
        <HeroSection
          onSelectHighlight={handleRequestWithTreatment}
          onExploreTreatments={() => scrollToSection('therapists')}
        />
        <TherapistsSection
          onSelectTreatment={setSelectedTreatment}
          liveServices={liveServices}
        />
        <ConcernsSection onSelectConcern={setSelectedConcern} />
        <ServicesSection onSelectService={setSelectedService} />
        <MethodsSection onSelectTreatment={setSelectedTreatment} />
        <FormacoesSection />
        <HowItStartsSection />
        <ExpectSection />
        <FeesSection liveServices={liveServices} />
        <VoicesSection onOpenCard={setSelectedVoiceCard} />
        <JournalSection
          onSelectArticle={setSelectedArticle}
          onShowAllArticles={() => setShowAllArticlesModal(true)}
        />
        <ContactSection preselectedTreatmentId={preselectedTreatmentId} />
        <FaqSection />
      </main>

      <Footer />
      <OfflineIndicator />
      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialTreatmentId={bookingTreatmentId}
      />

      {/* Modal: Detalhes do Tratamento */}
      <Modal
        open={Boolean(selectedTreatment)}
        onClose={() => setSelectedTreatment(null)}
        title={selectedTreatment?.name}
        size="lg"
      >
        {selectedTreatment && (
          <div className="grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <MediaSlot
                src={selectedTreatment.imageUrl}
                alt={selectedTreatment.name}
                tone={selectedTreatment.tone}
                initials={selectedTreatment.initials}
                variant="portrait"
                imgClassName="object-top"
                className="w-full h-64 sm:h-full min-h-[280px] rounded-t-[24px] sm:rounded-l-[24px] sm:rounded-tr-none"
              />
            </div>
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.13em] text-[#3B6F6D]">
                  {selectedTreatment.category} · {selectedTreatment.highlightBadge}
                </p>
                <h3 className="mt-2 font-serif text-[32px] leading-tight font-normal text-[#1E6A68]">
                  {selectedTreatment.name}
                </h3>
                <p className="mt-1 text-[14px] text-[#3B6F6D]">
                  {selectedTreatment.subtitle}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="rounded-full bg-[#E8EFEE] px-3 py-1 font-medium text-[#1E6A68]">
                    {selectedTreatment.priceLabel}
                  </span>
                  {selectedTreatment.durationLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#CFDCDC] px-3 py-1 text-[#3B6F6D] tabular-nums">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {selectedTreatment.durationLabel}
                    </span>
                  )}
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#275E5C]">
                  {selectedTreatment.description}
                </p>
                <ul className="mt-5 pt-4 border-t border-[#D2DEDD] space-y-2 text-[13.5px] text-[#1E6A68]">
                  {selectedTreatment.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="text-[#2D9B93] mt-0.5" aria-hidden="true">·</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[13.5px] text-[#3B6F6D]">
                  <strong className="font-medium text-[#1E6A68]">Indicado para:</strong>{' '}
                  {selectedTreatment.recommendedFor}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRequestWithTreatment(selectedTreatment.id)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6A68] px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#2D9B93] transition-colors cursor-pointer"
              >
                <span>Agendar / saber valor</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Área de Cuidado */}
      <Modal
        open={Boolean(selectedConcern)}
        onClose={() => setSelectedConcern(null)}
        title={selectedConcern?.category}
        size="md"
      >
        {selectedConcern && (
          <div className="p-7 sm:p-9 space-y-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              OBJETIVO · {selectedConcern.category}
            </p>
            <h3 className="font-serif text-[32px] leading-[1.15] font-normal text-[#1E6A68]">
              {selectedConcern.quote}
            </h3>
            <p className="text-[15px] leading-relaxed text-[#275E5C]">
              {selectedConcern.description}
            </p>
            <div className="pt-4 border-t border-[#D2DEDD]">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#3B6F6D]">
                Tratamentos recomendados
              </p>
              <ul className="mt-2.5 space-y-1.5 text-[14px] text-[#1E6A68]">
                {selectedConcern.recommendedTreatments.map((m) => (
                  <li key={m} className="flex items-center gap-2">
                    <span className="text-[#2D9B93]" aria-hidden="true">·</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handleRequestWithTreatment('')}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6A68] px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#2D9B93] transition-colors cursor-pointer"
            >
              Falar com a Cléo sobre isso
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </Modal>

      {/* Modal: Lista Completa de Serviços (Facial / Corporal) */}
      <Modal
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService?.title}
        size="md"
      >
        {selectedService && (
          <div className="p-7 sm:p-9 space-y-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D] tabular-nums">
              {selectedService.meta}
            </p>
            <h3 className="font-serif text-[34px] leading-tight font-normal text-[#1E6A68]">
              {selectedService.title}
            </h3>
            <p className="text-[15px] leading-relaxed text-[#275E5C]">
              {selectedService.description}
            </p>
            <ul className="space-y-2 pt-3 border-t border-[#D2DEDD] text-[14.5px] text-[#1E6A68]">
              {selectedService.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="text-[#2D9B93] mt-0.5" aria-hidden="true">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[13.5px] text-[#3B6F6D]">
              <strong className="font-medium text-[#1E6A68]">Indicado para:</strong>{' '}
              {selectedService.idealFor}
            </p>
            <button
              type="button"
              onClick={() => handleRequestWithTreatment('')}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6A68] px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#2D9B93] transition-colors cursor-pointer"
            >
              Pedir avaliação no Porto
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </Modal>

      {/* Modal: Destaque da Voz da Cléo */}
      <Modal
        open={Boolean(selectedVoiceCard)}
        onClose={() => setSelectedVoiceCard(null)}
        title={selectedVoiceCard?.title}
        size="md"
      >
        {selectedVoiceCard && (
          <div>
            <MediaSlot
              src={selectedVoiceCard.imageUrl}
              alt={selectedVoiceCard.title}
              tone={selectedVoiceCard.tone}
              initials={SITE_META.owner.initials}
              variant="portrait"
              imgClassName={
                selectedVoiceCard.id === 'voice-cr-seda'
                  ? 'object-contain object-bottom'
                  : 'object-center'
              }
              className={`w-full h-72 sm:h-80 rounded-t-[24px] ${
                selectedVoiceCard.id === 'voice-cr-seda'
                  ? 'bg-gradient-to-r from-[#928C89] to-[#9C9793]'
                  : ''
              }`}
            />
            <div className="p-7 space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                {selectedVoiceCard.eyebrow}
              </p>
              <h3 className="font-serif text-[30px] leading-tight text-[#1E6A68]">
                {selectedVoiceCard.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#275E5C]">
                {selectedVoiceCard.summary}
              </p>
              <button
                type="button"
                onClick={() => handleRequestWithTreatment('')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6A68] px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#2D9B93] transition-colors cursor-pointer"
              >
                Falar com a Cléo Ribeiro
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Leitor de Artigo */}
      <Modal
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title}
        size="lg"
      >
        {selectedArticle && (
          <article>
            <MediaSlot
              src={selectedArticle.imageUrl}
              alt={selectedArticle.title}
              tone={selectedArticle.tone}
              variant="scene"
              className="w-full h-56 sm:h-64 rounded-t-[24px]"
            />
            <div className="p-7 sm:p-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                {selectedArticle.category}
                <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                {selectedArticle.readTime}
                <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                {selectedArticle.date}
              </p>
              <h3 className="mt-3 font-serif text-[clamp(2rem,3.6vw,2.65rem)] leading-[1.1] font-normal text-[#1E6A68]">
                {selectedArticle.title}
              </h3>

              <div className="mt-5 pb-6 border-b border-[#D2DEDD] flex items-center gap-3">
                <MediaSlot
                  src={SITE_META.owner.imageUrl}
                  alt={SITE_META.owner.name}
                  tone={SITE_META.owner.tone}
                  initials={SITE_META.owner.initials}
                  variant="avatar"
                  className="h-9 w-9 rounded-full shrink-0"
                />
                <p className="text-[13.5px] text-[#275E5C]">
                  Por <span className="font-medium text-[#1E6A68]">{SITE_META.owner.name}</span> ·{' '}
                  {SITE_META.roleTitle}
                </p>
              </div>

              <div className="mt-6 space-y-4 text-[15.5px] leading-[1.75] text-[#1E5452] max-w-prose">
                {selectedArticle.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-8 rounded-[18px] bg-[#E8EFEE] p-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                  Pontos principais
                </p>
                <ul className="mt-3 space-y-2 text-[14px] text-[#1E6A68]">
                  {selectedArticle.takeaways.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="text-[#2D9B93] mt-0.5" aria-hidden="true">·</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        )}
      </Modal>

      {/* Modal: Arquivo de Dicas */}
      <Modal
        open={showAllArticlesModal}
        onClose={() => setShowAllArticlesModal(false)}
        title="Todas as dicas"
        size="lg"
      >
        <div className="p-7 sm:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
            DICAS DA CLÉO
          </p>
          <h3 className="mt-2 font-serif text-[32px] leading-tight text-[#1E6A68]">
            Todos os artigos
          </h3>
          <div className="mt-6 divide-y divide-[#D2DEDD]">
            {JOURNAL_ARTICLES.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => {
                  setShowAllArticlesModal(false);
                  setSelectedArticle(art);
                }}
                className="w-full py-5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 group cursor-pointer"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#3B6F6D]">
                    {art.category} · {art.date}
                  </p>
                  <p className="mt-1 font-serif text-[24px] text-[#1E6A68] group-hover:text-[#2D9B93] transition-colors">
                    {art.title}
                  </p>
                  <p className="mt-1 text-[13.5px] text-[#275E5C]">{art.excerpt}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#3B6F6D] shrink-0">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {art.readTime}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
