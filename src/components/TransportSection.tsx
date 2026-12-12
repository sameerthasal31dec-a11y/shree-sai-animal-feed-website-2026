import React, { useState } from 'react';
import { Truck } from 'lucide-react';
import { COPY } from '../data/defaults';
import { Language } from '../types';
import { Truck14TyreGraphic, TruckEicherGraphic } from './FodderGraphics';

interface TransportSectionProps {
  lang: Language;
}

const TRANSPORT_PHOTOS = [
  '/assets/aistudio/truck_14_tyre_india_1796888525351_59b116cf.jpg',
  '/src/assets/images/truck_eicher_fodder_1797066483132.jpg',
] as const;

export const TransportSection: React.FC<TransportSectionProps> = ({ lang }) => {
  const t = COPY[lang];
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  return (
    <section id="transport" className="bg-white py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-sm font-bold text-[#eb7a16] mb-2">
            {t.transportKicker}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#14532d] leading-tight mb-4">
            {t.transportTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.transportSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {t.transportFleet.map((vehicle, index) => (
            <div
              key={vehicle.title}
              className="rounded-2xl overflow-hidden bg-[#f8fbf9] border border-[#dfede3] shadow-sm flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8f3ec]">
                {!failedImages[index] ? (
                  <img
                    src={TRANSPORT_PHOTOS[index]}
                    alt={vehicle.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [index]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : index === 0 ? (
                  <Truck14TyreGraphic label={vehicle.title} />
                ) : (
                  <TruckEicherGraphic label={vehicle.title} />
                )}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <p className="absolute bottom-3.5 left-4 right-4 text-xs sm:text-sm font-bold text-[#ffbc6b]">
                  {vehicle.tag}
                </p>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-extrabold text-[#14532d] mb-2">
                    {vehicle.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {vehicle.desc}
                  </p>
                </div>
                <p className="inline-flex items-center gap-2 text-xs font-bold text-[#196e35] pt-3 border-t border-[#e3efe7]">
                  <Truck className="w-4 h-4 text-[#eb7a16] shrink-0" />
                  <span>{vehicle.spec}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
