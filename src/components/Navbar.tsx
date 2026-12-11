import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { COPY } from '../data/defaults';
import { Language } from '../types';

interface NavbarProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, onLanguageChange }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang];

  const navLinks = [
    { href: '#about', label: t.navAbout },
    { href: '#stock', label: t.navStock },
    { href: '#transport', label: t.navTransport },
    { href: '#contact', label: t.navContact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#e2efe6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single clean text element) */}
        <a
          href="#top"
          className="text-lg sm:text-xl font-extrabold tracking-tight text-[#14532d] whitespace-nowrap shrink-0 hover:text-[#196e35] transition-colors"
        >
          {t.brandShort}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#1b5e32] hover:text-[#eb7a16] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#eb7a16]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Compact EN | मराठी segmented language switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#edf6ef] border border-[#d6eadc]"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#eb7a16] text-white shadow-xs'
                  : 'text-[#1b5e32] hover:text-[#14532d]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('mr')}
              aria-pressed={lang === 'mr'}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'mr'
                  ? 'bg-[#eb7a16] text-white shadow-xs'
                  : 'text-[#1b5e32] hover:text-[#14532d]'
              }`}
            >
              मराठी
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#14532d] hover:bg-[#edf6ef] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#e2efe6] px-4 pt-2 pb-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-[#14532d] hover:bg-[#eef7f0] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
