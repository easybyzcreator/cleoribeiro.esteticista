import React, {useEffect, useMemo, useState} from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Link2,
  RotateCcw,
} from 'lucide-react';

interface AdminQrCodesTabProps {
  showToast: (type: 'success' | 'error', message: string) => void;
}

interface QrCardProps {
  title: string;
  eyebrow: string;
  description: string;
  url: string;
  fileName: string;
  icon: React.ReactNode;
  showToast: (type: 'success' | 'error', message: string) => void;
}

const QrCodeCard: React.FC<QrCardProps> = ({
  title,
  eyebrow,
  description,
  url,
  fileName,
  icon,
  showToast,
}) => {
  const [dataUrl, setDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const target = url.trim();
    if (!target) {
      setDataUrl('');
      return;
    }
    QRCode.toDataURL(target, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#154E4C',
        light: '#FFFFFF',
      },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [url]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('success', 'Link copiado para a área de transferência.');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast('error', 'Não foi possível copiar o link.');
    }
  };

  const handleDownload = () => {
    if (!dataUrl) {
      showToast('error', 'QR Code ainda não foi gerado.');
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    showToast('success', `QR Code "${title}" baixado em PNG.`);
  };

  return (
    <article className="rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-5 sm:p-7 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              {eyebrow}
            </p>
            <h3 className="mt-1 font-serif text-[26px] leading-tight font-normal text-[#1E6A68]">
              {title}
            </h3>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EFEE] text-[#1E6A68] border border-[#CFDCDC]">
            {icon}
          </span>
        </div>

        <p className="text-[13.5px] leading-relaxed text-[#3B6F6D]">{description}</p>

        {/* QR Code Preview */}
        <div className="mx-auto max-w-[260px] rounded-[20px] bg-white border border-[#D2DEDD] p-4 shadow-sm flex items-center justify-center aspect-square">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt={`QR Code de ${title}`}
              className="h-full w-full object-contain rounded-[8px]"
            />
          ) : (
            <p className="text-[12.5px] text-[#7A9C9A] text-center">
              Informe um endereço válido para gerar o QR Code.
            </p>
          )}
        </div>

        <div className="rounded-[12px] bg-[#EFF5F4] border border-[#DCE7E6] px-3.5 py-2.5 text-[12.5px] text-[#1E6A68] break-all font-mono">
          {url}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-2 border-t border-[#E6EFEE]">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!dataUrl}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1E6A68] hover:bg-[#2D9B93] disabled:opacity-50 text-white px-5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Baixar PNG</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white hover:bg-[#E8EFEE] text-[#1E6A68] px-4 py-2.5 text-[13px] font-medium transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#21A68E]" aria-hidden="true" />
              <span>Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copiar link</span>
            </>
          )}
        </button>

        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white hover:bg-[#E8EFEE] text-[#1E6A68] px-4 py-2.5 text-[13px] font-medium transition-colors"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span>Abrir página</span>
        </a>
      </div>
    </article>
  );
};

export const AdminQrCodesTab: React.FC<AdminQrCodesTabProps> = ({showToast}) => {
  const defaultOrigin = useMemo(
    () => (typeof window !== 'undefined' ? window.location.origin : ''),
    [],
  );
  const [baseUrl, setBaseUrl] = useState(defaultOrigin);

  const normalizedBase = useMemo(() => {
    const cleaned = baseUrl.trim().replace(/\/+$/, '');
    return cleaned || defaultOrigin;
  }, [baseUrl, defaultOrigin]);

  const mainSiteUrl = `${normalizedBase}/`;
  const linksBioUrl = `${normalizedBase}/#/links`;

  return (
    <section className="space-y-6">
      <div className="rounded-[24px] bg-[#FCFEFD] border border-[#D2DEDD] p-5 sm:p-7 space-y-4">
        <div className="border-b border-[#E3ECEB] pb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
            DIVULGAÇÃO E IMPRESSOS
          </p>
          <h2 className="mt-1 font-serif text-[28px] leading-tight font-normal text-[#1E6A68]">
            Gerador de QR Codes
          </h2>
          <p className="mt-1 text-[13.5px] text-[#3B6F6D]">
            Baixe os códigos em alta resolução (PNG 1024×1024) para cartões de visita, recepção,
            balcão ou materiais do Instagram.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="qr-base-url"
            className="block text-[12.5px] font-medium text-[#1E6A68]"
          >
            Endereço base (domínio) do site
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="qr-base-url"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://seudominio.com"
              className="flex-1 min-w-0 rounded-[12px] bg-white border border-[#CFDCDC] px-3.5 py-2.5 text-[13.5px] text-[#1E6A68] focus:border-[#2D9B93] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setBaseUrl(defaultOrigin)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CFDCDC] bg-white hover:bg-[#E8EFEE] text-[#1E6A68] px-4 py-2.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restaurar endereço atual</span>
            </button>
          </div>
          <p className="text-[11.5px] text-[#5B817F]">
            Dica: quando publicar em um domínio próprio, basta colar o endereço final acima para
            gerar QR Codes definitivos.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QrCodeCard
          eyebrow="SITE COMPLETO"
          title="Site Principal"
          description="Direciona a cliente diretamente para a página principal com todos os tratamentos, valores, agenda e mapa."
          url={mainSiteUrl}
          fileName="cleo-ribeiro-site-qrcode.png"
          icon={<Globe className="h-4 w-4" aria-hidden="true" />}
          showToast={showToast}
        />

        <QrCodeCard
          eyebrow="LINK NA BIO"
          title="Mini Site de Links"
          description="Direciona para a página compacta ideal para a bio do Instagram, com agendamento rápido e contatos principais."
          url={linksBioUrl}
          fileName="cleo-ribeiro-links-qrcode.png"
          icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
          showToast={showToast}
        />
      </div>
    </section>
  );
};
