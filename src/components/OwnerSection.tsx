import React, { useState } from 'react';
import { Award, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COPY } from '../data/defaults';
import { buildTelUrl, buildWhatsAppUrl, isSafeImageUrl, PRIMARY_WHATSAPP } from '../lib/utils';
import { Language, OwnerProfile } from '../types';

interface OwnerSectionProps {
  lang: Language;
  profile: OwnerProfile;
}

export const OwnerSection: React.FC<OwnerSectionProps> = ({ lang, profile }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const t = COPY[lang];

  const fullName = lang === 'mr' ? profile.fullNameMr : profile.fullNameEn;
  const role = lang === 'mr' ? profile.roleMr : profile.roleEn;
  const intro = lang === 'mr' ? profile.introMr : profile.introEn;
  const location = lang === 'mr' ? profile.locationMr : profile.locationEn;
  const directPhone = profile.phone || '7588606075';
  const whatsappPhone = profile.whatsapp || PRIMARY_WHATSAPP;
  const hasValidPhoto = !imgFailed && isSafeImageUrl(profile.photoUrl);

  const ownerWaMsg =
    lang === 'mr'
      ? 'नमस्कार, श्री साई ॲनिमल फीड कंपनीच्या सुका चारा पुरवठ्याबद्दल मला थेट संवाद साधायचा आहे.'
      : 'Hello, I would like to connect directly regarding wholesale dry fodder supply from Shree Sai Animal Feed Company.';

  return (
    <section id="owner" className="bg-[#eef7f0] py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-sm font-bold text-[#eb7a16] mb-2">
            {t.ownerKicker}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#14532d] leading-tight">
            {t.ownerTitle}
          </h2>
        </div>

        <div
          className={`bg-white rounded-3xl border border-[#d9eadf] shadow-sm overflow-hidden ${
            hasValidPhoto ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch' : ''
          }`}
        >
          {/* Left Panel: Shown only when an actual Owner Photograph is uploaded in Admin CMS */}
          {hasValidPhoto && (
            <div className="lg:col-span-5 bg-[#f5faf6] border-b lg:border-b-0 lg:border-r border-[#e2efe6] flex items-center justify-center min-h-[300px] lg:min-h-[380px]">
              <img
                src={profile.photoUrl}
                alt={fullName}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover max-h-[460px]"
              />
            </div>
          )}

          {/* Owner Name, Role, Introduction & Direct Actions */}
          <div
            className={`${
              hasValidPhoto ? 'lg:col-span-7' : 'w-full'
            } p-8 sm:p-10 lg:p-12 flex flex-col justify-center`}
          >
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#eb7a16] mb-3">
              <Award className="w-4 h-4 shrink-0" />
              <span>{t.brandFull}</span>
            </p>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#14532d] mb-5">
              {fullName}
            </h3>

            {/* Role box using subtle surface contrast & all-around hairline border */}
            <div className="rounded-xl bg-[#f6fbf7] border border-[#dcece1] px-5 py-4 mb-6">
              <p className="text-xs font-semibold text-slate-500 mb-1">
                {t.ownerRoleLabel}
              </p>
              <p className="text-sm sm:text-base font-bold text-[#14532d]">
                {role}
              </p>
            </div>

            <div className="space-y-3.5 text-[15.5px] text-slate-700 leading-relaxed mb-7">
              {intro
                .split(/\n\s*\n/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph, idx, arr) => (
                  <p
                    key={idx}
                    className={
                      arr.length > 1 && idx === arr.length - 1
                        ? 'font-semibold text-[#14532d]'
                        : undefined
                    }
                  >
                    {paragraph}
                  </p>
                ))}
            </div>

            <div className="pt-5 border-t border-[#e8f2eb]">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 mb-5">
                <MapPin className="w-4 h-4 text-[#eb7a16] shrink-0" />
                <span>{location}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppUrl(whatsappPhone, ownerWaMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#eb7a16] text-white text-sm font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.ownerWhatsAppCta}</span>
                </a>
                <a
                  href={buildTelUrl(directPhone)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#196e35] text-white text-sm font-bold hover:bg-[#13572a] transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4" />
                  <span className="font-tabular">
                    {t.ownerCallCta} · {directPhone}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
