import React from 'react';
import { ArrowRight, MessageCircle, Wheat } from 'lucide-react';
import { COPY, HERO_WAREHOUSE_IMAGE } from '../data/defaults';
import { buildWhatsAppUrl, PRIMARY_WHATSAPP } from '../lib/utils';
import { Language } from '../types';

interface HeroSectionProps {
  lang: Language;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ lang }) => {
  const t = COPY[lang];
  const whatsappMessage =
    lang === 'mr'
      ? 'नमस्कार श्री साई ॲनिमल फीड कंपनी, मला सुका चारा व पशुखाद्याच्या ताज्या दरांची माहिती हवी आहे.'
      : 'Hello Shree Sai Animal Feed Company, I would like the latest wholesale rates for dry fodder and animal feed.';

  return (
    <section id="top" className="bg-[#196e35] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Value proposition */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-bold text-[#ffad52] tracking-wide mb-4">
              {t.heroKicker}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold leading-[1.18] tracking-tight text-white mb-6">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#e0f2e6] leading-relaxed max-w-xl mb-8">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#stock"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#14532d] text-sm font-bold hover:bg-[#f0faf3] transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>{t.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={buildWhatsAppUrl(PRIMARY_WHATSAPP, whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#eb7a16] text-white text-sm font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.heroWhatsAppCta}</span>
              </a>
            </div>
          </div>

          {/* Right column: Full-height agricultural warehouse photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden bg-[#125227] shadow-lg border border-white/15">
              <img
                src={HERO_WAREHOUSE_IMAGE}
                alt={t.heroImageCaption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#eb7a16] text-white shrink-0 shadow-sm">
                  <Wheat className="w-5 h-5" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  {t.heroImageCaption}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline separator & 4-card highlight strip */}
        <div className="mt-12 pt-8 border-t border-white/20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.heroHighlights.map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl px-5 py-4 shadow-sm"
              >
                <p className="text-xs font-bold text-[#eb7a16] mb-1">
                  {item.label}
                </p>
                <p className="text-base font-extrabold text-[#14532d]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
