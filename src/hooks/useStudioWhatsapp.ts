import {useEffect, useState} from 'react';
import {SITE_META} from '../data/siteContent';
import {fetchPublicAgenda} from '../lib/agendaApi';
import {
  DEFAULT_STUDIO_WHATSAPP_PHONE,
  buildTelHref,
  buildWhatsAppHref,
} from '../types/agenda';

const DEFAULT_WHATSAPP_GREETING =
  'Olá Cléo! Gostaria de saber mais sobre os tratamentos.';

interface StudioWhatsappState {
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
}

const DEFAULT_STATE: StudioWhatsappState = {
  phoneDisplay: SITE_META.phoneInternational || DEFAULT_STUDIO_WHATSAPP_PHONE,
  phoneHref: SITE_META.phoneHref,
  whatsappHref: SITE_META.whatsappHref,
};

let cachedPhone = '';

function buildStateFromPhone(raw?: string): StudioWhatsappState {
  const cleaned = (raw || '').trim();
  if (!cleaned) return DEFAULT_STATE;
  const waHref = buildWhatsAppHref(cleaned, DEFAULT_WHATSAPP_GREETING);
  if (!waHref) return DEFAULT_STATE;
  return {
    phoneDisplay: cleaned,
    phoneHref: buildTelHref(cleaned),
    whatsappHref: waHref,
  };
}

export function useStudioWhatsapp(): StudioWhatsappState {
  const [state, setState] = useState<StudioWhatsappState>(() =>
    cachedPhone ? buildStateFromPhone(cachedPhone) : DEFAULT_STATE,
  );

  useEffect(() => {
    let active = true;

    const load = () => {
      void fetchPublicAgenda()
        .then((data) => {
          if (!active) return;
          const raw = (data.whatsappPhone || '').trim();
          cachedPhone = raw;
          setState(buildStateFromPhone(raw));
        })
        .catch(() => {
          // Keep default studio phone on offline/network errors.
        });
    };

    load();
    const handleUpdated = () => load();
    window.addEventListener('studio-agenda-updated', handleUpdated);
    return () => {
      active = false;
      window.removeEventListener('studio-agenda-updated', handleUpdated);
    };
  }, []);

  return state;
}
