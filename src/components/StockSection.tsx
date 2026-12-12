import React, { useState } from 'react';
import { MapPin, MessageCircle, Package, Phone, Scale } from 'lucide-react';
import { COPY, DEFAULT_GRAPHIC_PHOTOS, GIR_COW_BANNER_IMAGE } from '../data/defaults';
import { buildTelUrl, buildWhatsAppUrl, isSafeImageUrl, PRIMARY_WHATSAPP } from '../lib/utils';
import { Language, StockItem } from '../types';
import { FodderGraphic } from './FodderGraphics';

interface StockSectionProps {
  lang: Language;
  items: StockItem[];
  loading: boolean;
}

const StockCardMedia: React.FC<{ item: StockItem; primaryName: string }> = ({
  item,
  primaryName,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const rawUrl = item.imageUrl.trim();
  const remappedUrl =
    rawUrl === '/src/assets/images/fodder_corn_silage_1797009374014.jpg'
      ? DEFAULT_GRAPHIC_PHOTOS.silage
      : rawUrl.startsWith('/src/assets/images/') && !rawUrl.includes('?')
        ? `${rawUrl}?v=2`
        : rawUrl;
  const resolvedUrl = remappedUrl || DEFAULT_GRAPHIC_PHOTOS[item.graphicType] || '';
  const canShowPhoto = !imgFailed && isSafeImageUrl(resolvedUrl);

  return (
    <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#f2f7f3] mb-4">
      {canShowPhoto ? (
        <img
          src={resolvedUrl}
          alt={primaryName}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <FodderGraphic type={item.graphicType} label={primaryName} />
      )}
    </div>
  );
};

export const StockSection: React.FC<StockSectionProps> = ({ lang, items, loading }) => {
  const t = COPY[lang];

  const bannerWhatsAppMsg =
    lang === 'mr'
      ? 'नमस्कार श्री साई ॲनिमल फीड अँड फॉडर कंपनी, उपलब्ध सुका चारा साठा आणि ताज्या दरांची माहिती पाठवा.'
      : 'Hello Shree Sai Animal Feed & Fodder Company, please share latest rates and available dry fodder stock.';

  return (
    <section id="stock" className="bg-[#eef7f0] py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Gir Cow Feature Banner */}
        <div className="rounded-3xl overflow-hidden bg-[#196e35] text-white shadow-md mb-12 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-sm font-bold text-[#ffad52] mb-2">
              {t.stockKicker}
            </p>
            <p className="text-base sm:text-lg font-extrabold text-white mb-2">
              {t.brandFull}
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#d5f0de] mb-6">
              <MapPin className="w-4 h-4 text-[#ffad52] shrink-0" />
              <span>{t.stockLocation}</span>
            </p>

            <h2 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-extrabold leading-[1.22] text-white mb-4">
              {t.stockBannerTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#dff2e5] leading-relaxed mb-7 max-w-xl">
              {t.stockBannerSub}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={buildWhatsAppUrl(PRIMARY_WHATSAPP, bannerWhatsAppMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#eb7a16] text-white text-sm font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.stockWhatsApp}</span>
              </a>
              <a
                href={buildTelUrl(PRIMARY_WHATSAPP)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#14532d] text-sm font-bold hover:bg-[#f2faf4] transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <Phone className="w-4 h-4 text-[#eb7a16]" />
                <span className="font-tabular">
                  {t.stockCall} · {PRIMARY_WHATSAPP}
                </span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[260px] lg:min-h-full bg-[#125227]">
            <img
              src={GIR_COW_BANNER_IMAGE}
              alt={
                lang === 'mr'
                  ? 'सुका चारा खाणारी भारतीय गीर गाय'
                  : 'Indian Gir cow eating dry fodder'
              }
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Stock Product Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 shadow-sm border border-[#dfede3] animate-pulse"
              >
                <div className="aspect-[4/3] rounded-xl bg-[#e6f1e9] mb-4" />
                <div className="h-4 w-24 bg-[#e6f1e9] rounded mb-2" />
                <div className="h-6 w-40 bg-[#e6f1e9] rounded mb-4" />
                <div className="h-14 w-full bg-[#f2f8f4] rounded-xl mb-4" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-10 bg-[#e6f1e9] rounded-lg" />
                  <div className="h-10 bg-[#e6f1e9] rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, idx) => {
              const primaryName = lang === 'mr' ? item.nameMr : item.nameEn;
              const secondaryName = lang === 'mr' ? item.nameEn : item.nameMr;
              const qtyText = lang === 'mr' ? item.quantityMr : item.quantityEn;
              const packingText = lang === 'mr' ? item.packingMr : item.packingEn;
              const displayIndex = `#${String(idx + 1).padStart(2, '0')}`;

              const itemWhatsAppMsg =
                lang === 'mr'
                  ? `नमस्कार श्री साई ॲनिमल फीड कंपनी, मला "${item.nameMr}" (${item.nameEn}) बद्दल ताजा दर आणि उपलब्ध साठा हवा आहे.`
                  : `Hello Shree Sai Animal Feed Company, please share the latest price and availability for "${item.nameEn}" (${item.nameMr}).`;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-[#dfede3] shadow-sm flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <StockCardMedia item={item} primaryName={primaryName} />

                    {/* Unboxed metadata row: availability + tabular index */}
                    <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                      <span
                        className={`font-bold ${
                          item.available ? 'text-[#196e35]' : 'text-slate-500'
                        }`}
                      >
                        {item.available ? t.stockAvailable : t.stockOutOfStock}
                      </span>
                      <span className="font-tabular font-semibold text-slate-400">
                        {displayIndex}
                      </span>
                    </div>

                    {/* Product Title & Secondary Language Name */}
                    <h3 className="text-lg font-extrabold text-[#14532d] leading-snug">
                      {primaryName}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5 mb-4">
                      {secondaryName}
                    </p>

                    {/* Stock & Packing Details Box */}
                    <div className="rounded-xl bg-[#f7fbf8] border border-[#e3efe7] px-3.5 py-3 mb-4 space-y-2">
                      <div className="flex items-start justify-between gap-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 shrink-0">
                          <Scale className="w-3.5 h-3.5 text-[#eb7a16]" />
                          <span>{t.stockQtyLabel}</span>
                        </span>
                        <span
                          className={`text-right font-bold ${
                            qtyText
                              ? 'text-[#14532d] font-tabular'
                              : 'text-[#196e35] leading-snug'
                          }`}
                        >
                          {qtyText || t.stockUnpopulatedQty}
                        </span>
                      </div>

                      {packingText && (
                        <div className="flex items-center justify-between gap-3 text-xs pt-2 border-t border-[#e7f1ea]">
                          <span className="inline-flex items-center gap-1.5 text-slate-600 shrink-0">
                            <Package className="w-3.5 h-3.5 text-[#eb7a16]" />
                            <span>{t.stockPackingLabel}</span>
                          </span>
                          <span className="font-bold text-slate-800 text-right">
                            {packingText}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Actions: Orange WhatsApp + Green Call Now */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <a
                      href={buildWhatsAppUrl(PRIMARY_WHATSAPP, itemWhatsAppMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#eb7a16] text-white text-xs font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.stockWhatsAppShort}</span>
                    </a>
                    <a
                      href={buildTelUrl(PRIMARY_WHATSAPP)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.stockCall}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Green Bulk Order CTA Strip */}
        <div className="mt-10 rounded-2xl bg-[#196e35] text-white px-6 py-7 sm:px-9 sm:py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-sm">
          <div>
            <p className="text-xs font-bold text-[#ffad52] mb-1.5">
              {t.brandFull}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {t.stockCtaHeadline}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={buildWhatsAppUrl(PRIMARY_WHATSAPP, bannerWhatsAppMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#eb7a16] text-white text-sm font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="font-tabular">
                {t.stockWhatsApp} ({PRIMARY_WHATSAPP})
              </span>
            </a>
            <a
              href={buildTelUrl(PRIMARY_WHATSAPP)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#14532d] text-sm font-bold hover:bg-[#f2faf4] transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#eb7a16]" />
              <span>{t.stockCall}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
