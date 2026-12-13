import React from 'react';
import { Lock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COPY } from '../data/defaults';
import { buildTelUrl, buildWhatsAppUrl, CONTACT_NUMBERS, PRIMARY_WHATSAPP } from '../lib/utils';
import { Language } from '../types';

interface FooterProps {
  lang: Language;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, onOpenAdmin }) => {
  const t = COPY[lang];

  return (
    <>
      <footer className="bg-[#196e35] text-white border-t-4 border-[#eb7a16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Brand column */}
            <div className="md:col-span-5">
              <h2 className="text-xl font-extrabold text-white mb-3">
                {t.brandShort}
              </h2>
              <p className="text-sm text-[#d6eedd] leading-relaxed max-w-md mb-4">
                {t.footerDesc}
              </p>
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#ffad52]">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{t.locationCardPrimary}</span>
              </p>
            </div>

            {/* Quick Links column */}
            <div className="md:col-span-3">
              <h3 className="text-sm font-extrabold text-white mb-4">
                {t.footerQuickLinks}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#d6eedd]">
                <li>
                  <a href="#about" className="hover:text-[#ffad52] transition-colors">
                    {t.navAbout}
                  </a>
                </li>
                <li>
                  <a href="#stock" className="hover:text-[#ffad52] transition-colors">
                    {t.navStock}
                  </a>
                </li>
                <li>
                  <a href="#transport" className="hover:text-[#ffad52] transition-colors">
                    {t.navTransport}
                  </a>
                </li>
                <li>
                  <a href="#owner" className="hover:text-[#ffad52] transition-colors">
                    {t.ownerTitle}
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-[#ffad52] transition-colors">
                    {t.navContact}
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact column */}
            <div className="md:col-span-4">
              <h3 className="text-sm font-extrabold text-white mb-4">
                {t.footerContactTitle}
              </h3>
              <div className="space-y-2.5 mb-5">
                {CONTACT_NUMBERS.map((item) => (
                  <a
                    key={item.number}
                    href={buildTelUrl(item.number)}
                    className="flex items-center gap-2.5 text-sm font-bold font-tabular text-white hover:text-[#ffad52] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#ffad52] shrink-0" />
                    <span>{item.number}</span>
                  </a>
                ))}
              </div>
              <a
                href={buildWhatsAppUrl(PRIMARY_WHATSAPP)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#eb7a16] text-white text-xs sm:text-sm font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="font-tabular">{t.footerPrimaryWa}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Absolute Bottom Copyright & Developer Credit Bar */}
        <div className="bg-[#0e3d1e] border-t border-white/15">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-center gap-2.5 text-center">
            <p className="text-xs text-slate-200/90 leading-relaxed max-w-4xl">
              © 2026 Shree Sai Animal Feed and Fodder Trading Company. All Rights Reserved.{' '}
              <span className="mx-1 text-white/40" aria-hidden="true">|</span>{' '}
              Designed &amp; Developed by{' '}
              <a
                href={import.meta.env.VITE_ADSHUB_URL || 'https://adshubdigitalmarketing.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline decoration-white/35 underline-offset-4 hover:text-[#ffad52] hover:decoration-[#ffad52] transition-colors"
              >
                ADSHUB Digital Marketing Services
              </a>
              .
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="sm:absolute sm:right-6 lg:right-8 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300/80 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.adminLink}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button */}
      <a
        href={buildWhatsAppUrl(PRIMARY_WHATSAPP)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Enquiry 9370589002"
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#eb7a16] text-white text-sm font-bold shadow-lg hover:bg-[#d96b0c] transition-transform duration-150 hover:scale-[1.02]"
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>
    </>
  );
};
