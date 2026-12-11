import React from 'react';
import { COPY } from '../data/defaults';
import { Language } from '../types';

interface AboutSectionProps {
  lang: Language;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ lang }) => {
  const t = COPY[lang];

  return (
    <section id="about" className="bg-white py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left column: Company overview */}
          <div className="lg:col-span-5">
            <p className="text-sm font-bold text-[#eb7a16] mb-3">
              {t.aboutKicker}
            </p>
            <h2 className="text-3xl sm:text-[2.15rem] font-extrabold text-[#14532d] leading-[1.24] mb-6">
              {t.aboutTitle}
            </h2>
            <p className="text-[15.5px] text-slate-700 leading-relaxed mb-5">
              {t.aboutP1}
            </p>
            <p className="text-[15.5px] text-slate-700 leading-relaxed">
              {t.aboutP2}
            </p>
          </div>

          {/* Right column: 2x2 Key Services cards */}
          <div className="lg:col-span-7">
            <h3 className="text-lg font-extrabold text-[#14532d] mb-5">
              {t.servicesHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {t.services.map((service) => (
                <div
                  key={service.num}
                  className="bg-[#f7fbf8] border border-[#dfede3] rounded-2xl p-6"
                >
                  <p className="text-sm font-extrabold font-tabular text-[#eb7a16] mb-2">
                    {service.num}
                  </p>
                  <h4 className="text-base font-extrabold text-[#14532d] mb-2">
                    {service.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
