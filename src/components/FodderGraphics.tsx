import React from 'react';
import { GraphicType } from '../types';

interface FodderGraphicProps {
  type: GraphicType;
  label: string;
}

export const FodderGraphic: React.FC<FodderGraphicProps> = ({ type, label }) => {
  switch (type) {
    case 'bhopal_wheat':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={label}>
          <defs>
            <linearGradient id="bwSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d8eef8" />
              <stop offset="55%" stopColor="#f6eedc" />
              <stop offset="100%" stopColor="#d4b078" />
            </linearGradient>
            <linearGradient id="bwHeap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f1cc6b" />
              <stop offset="55%" stopColor="#d9a13b" />
              <stop offset="100%" stopColor="#ad7822" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bwSky)" />
          <rect y="185" width="400" height="115" fill="#c7a77b" />
          {/* Rural godown roof silhouette */}
          <path d="M20 185 L20 112 L150 96 L210 116 L210 185 Z" fill="#8b6f4e" opacity="0.55" />
          <path d="M12 115 L150 92 L220 118" stroke="#5d4831" strokeWidth="5" fill="none" />
          {/* Golden chopped Bhopal wheat straw mound */}
          <path d="M22 252 Q85 95 162 115 Q225 130 258 252 Z" fill="url(#bwHeap)" />
          {/* Fine golden straw texture lines */}
          <g stroke="#fff2c2" strokeWidth="2.2" strokeLinecap="round" opacity="0.8">
            <line x1="78" y1="185" x2="105" y2="148" />
            <line x1="112" y1="195" x2="142" y2="145" />
            <line x1="145" y1="215" x2="178" y2="168" />
            <line x1="95" y1="228" x2="132" y2="192" />
            <line x1="158" y1="238" x2="195" y2="198" />
            <line x1="60" y1="225" x2="88" y2="192" />
          </g>
          {/* Stacked 50 kg PP bags */}
          <g transform="translate(222, 165)">
            <rect x="0" y="54" width="142" height="36" rx="14" fill="#f7f7f5" stroke="#c8c6bd" strokeWidth="2" />
            <rect x="8" y="24" width="132" height="36" rx="14" fill="#ffffff" stroke="#c8c6bd" strokeWidth="2" />
            <rect x="18" y="-4" width="114" height="34" rx="13" fill="#fcfcfa" stroke="#c8c6bd" strokeWidth="2" />
            <line x1="28" y1="13" x2="120" y2="13" stroke="#196e35" strokeWidth="3" opacity="0.7" />
            <line x1="20" y1="42" x2="126" y2="42" stroke="#eb7a16" strokeWidth="3" opacity="0.75" />
            <text x="75" y="77" textAnchor="middle" fill="#155d2c" fontSize="13" fontWeight="700">50 KG PACKING</text>
          </g>
        </svg>
      );

    case 'tur_phalli':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={label}>
          <defs>
            <linearGradient id="tpBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#efe4cf" />
              <stop offset="100%" stopColor="#cfb58b" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#tpBg)" />
          <ellipse cx="200" cy="252" rx="168" ry="34" fill="#a8875b" opacity="0.45" />
          {/* Jute sack on left */}
          <path d="M52 248 Q48 145 72 118 L158 118 Q182 145 178 248 Z" fill="#b48d58" stroke="#7d5d32" strokeWidth="2.5" />
          <ellipse cx="115" cy="118" rx="44" ry="16" fill="#6b4e2b" />
          {/* Pigeon pea pods bursting out */}
          <g fill="#8c693a" stroke="#5c4221" strokeWidth="1.8">
            <ellipse cx="95" cy="116" rx="18" ry="7" transform="rotate(-22 95 116)" />
            <ellipse cx="116" cy="112" rx="20" ry="7" transform="rotate(8 116 112)" />
            <ellipse cx="136" cy="117" rx="17" ry="6.5" transform="rotate(28 136 117)" />
          </g>
          {/* Traditional wooden winnowing tray with pigeon pea pods */}
          <path d="M188 156 L354 142 Q370 198 340 248 L194 252 Q170 205 188 156 Z" fill="#9c7548" stroke="#664927" strokeWidth="3" />
          <path d="M202 168 L342 156 Q352 198 330 236 L206 238 Q188 202 202 168 Z" fill="#775832" />
          {/* Detailed dried pigeon pea pods */}
          <g stroke="#4e371b" strokeWidth="1.5">
            {[
              [228, 186, -18], [262, 180, 12], [298, 178, -28], [322, 192, 24],
              [236, 206, 15], [274, 202, -12], [308, 208, 18], [224, 224, -8],
              [260, 224, 22], [296, 226, -16], [322, 222, 8],
            ].map(([x, y, rot], idx) => (
              <g key={idx} transform={`translate(${x},${y}) rotate(${rot})`}>
                <rect x="-18" y="-5" width="36" height="10" rx="5" fill={idx % 2 === 0 ? '#c9a66b' : '#b28c50'} />
                <circle cx="-9" cy="0" r="3" fill="#e2c997" />
                <circle cx="0" cy="0" r="3" fill="#e2c997" />
                <circle cx="9" cy="0" r="3" fill="#e2c997" />
              </g>
            ))}
          </g>
          {/* Accent tag on sack */}
          <rect x="74" y="168" width="82" height="32" rx="6" fill="#f7f2e7" opacity="0.92" />
          <text x="115" y="188" textAnchor="middle" fill="#155d2c" fontSize="12" fontWeight="700">TUR PHALLI</text>
        </svg>
      );

    case 'tur_bhusa':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={label}>
          <defs>
            <linearGradient id="tbBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#efe7d8" />
              <stop offset="100%" stopColor="#cbb692" />
            </linearGradient>
            <linearGradient id="tbPile" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e2c182" />
              <stop offset="60%" stopColor="#be9350" />
              <stop offset="100%" stopColor="#8d6832" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#tbBg)" />
          <rect y="200" width="400" height="100" fill="#b49a73" />
          {/* Machine-processed fine tur bhusa mound */}
          <path d="M18 258 Q105 92 205 148 Q265 182 292 258 Z" fill="url(#tbPile)" />
          {/* Fine milled texture dots & flecks */}
          <g fill="#f6e3b8" opacity="0.85">
            {Array.from({ length: 32 }).map((_, i) => (
              <circle
                key={i}
                cx={55 + ((i * 29) % 190)}
                cy={152 + ((i * 19) % 92)}
                r={i % 3 === 0 ? 2.6 : 1.7}
              />
            ))}
          </g>
          {/* Standing 50 kg white PP bag */}
          <g transform="translate(244, 78)">
            <path d="M24 22 Q68 8 112 22 L124 176 Q68 188 12 176 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
            <path d="M46 20 Q68 4 90 20" fill="none" stroke="#94a3b8" strokeWidth="4" />
            <rect x="24" y="64" width="88" height="68" rx="6" fill="#eef7f0" stroke="#196e35" strokeWidth="1.5" />
            <text x="68" y="88" textAnchor="middle" fill="#155d2c" fontSize="13" fontWeight="800">TUR BHUSA</text>
            <text x="68" y="106" textAnchor="middle" fill="#eb7a16" fontSize="10" fontWeight="700">MACHINE MAL</text>
            <text x="68" y="122" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">50 KG NET</text>
          </g>
        </svg>
      );

    case 'chana':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={label}>
          <defs>
            <linearGradient id="chSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5f1e7" />
              <stop offset="60%" stopColor="#f5ecda" />
              <stop offset="100%" stopColor="#cbb288" />
            </linearGradient>
            <linearGradient id="chHeap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ecc97d" />
              <stop offset="65%" stopColor="#c99a49" />
              <stop offset="100%" stopColor="#946c2c" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#chSky)" />
          <rect y="192" width="400" height="108" fill="#bfa47c" />
          {/* Chana bhusa golden-beige gram husk mound */}
          <path d="M36 258 Q135 66 208 78 Q284 90 364 258 Z" fill="url(#chHeap)" />
          {/* Dried chickpea husk flakes & stems */}
          <g stroke="#fff3cf" strokeWidth="2" strokeLinecap="round" opacity="0.82">
            <line x1="125" y1="158" x2="152" y2="128" />
            <line x1="185" y1="145" x2="218" y2="118" />
            <line x1="235" y1="172" x2="268" y2="145" />
            <line x1="145" y1="205" x2="182" y2="178" />
            <line x1="215" y1="218" x2="255" y2="195" />
            <line x1="92" y1="224" x2="128" y2="196" />
            <line x1="276" y1="226" x2="310" y2="202" />
          </g>
          {/* Small gram pods accent */}
          <g fill="#f3dca2" stroke="#855f23" strokeWidth="1.5">
            <ellipse cx="164" cy="242" rx="12" ry="7" transform="rotate(-15 164 242)" />
            <ellipse cx="195" cy="248" rx="13" ry="7" transform="rotate(12 195 248)" />
            <ellipse cx="228" cy="242" rx="12" ry="7" transform="rotate(-8 228 242)" />
          </g>
        </svg>
      );

    case 'haripatti':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={label}>
          <defs>
            <linearGradient id="hpBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e3f1e5" />
              <stop offset="100%" stopColor="#b8ccb2" />
            </linearGradient>
            <linearGradient id="hpPile" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6f9c4e" />
              <stop offset="55%" stopColor="#4c7a34" />
              <stop offset="100%" stopColor="#2f5420" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#hpBg)" />
          <rect y="198" width="400" height="102" fill="#9e9278" />
          {/* Dried green leafy Haripatti fodder heap */}
          <path d="M22 256 Q104 88 188 128 Q242 154 274 256 Z" fill="url(#hpPile)" />
          {/* Leafy texture highlights */}
          <g fill="#a3cc7a" opacity="0.85">
            {[
              [88, 172, -25], [122, 152, 18], [156, 168, -12], [110, 198, 28],
              [148, 206, -18], [186, 195, 14], [76, 224, -8], [134, 232, 22],
              [178, 230, -22], [216, 224, 15],
            ].map(([x, y, rot], idx) => (
              <ellipse key={idx} cx={x} cy={y} rx="12" ry="4.5" transform={`rotate(${rot} ${x} ${y})`} />
            ))}
          </g>
          {/* Standing Haripatti 50 kg sack */}
          <g transform="translate(248, 86)">
            <path d="M20 20 Q64 6 108 20 L118 168 Q64 180 10 168 Z" fill="#efe6d5" stroke="#a69578" strokeWidth="2.5" />
            <ellipse cx="64" cy="20" rx="44" ry="12" fill="#4f7c36" />
            <rect x="22" y="64" width="84" height="62" rx="6" fill="#ffffff" stroke="#196e35" strokeWidth="1.5" />
            <text x="64" y="88" textAnchor="middle" fill="#155d2c" fontSize="13" fontWeight="800">HARIPATTI</text>
            <text x="64" y="106" textAnchor="middle" fill="#eb7a16" fontSize="10" fontWeight="700">LEAFY FODDER</text>
            <text x="64" y="120" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">50 KG PACK</text>
          </g>
        </svg>
      );

    case 'tush':
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={label}>
          <defs>
            <linearGradient id="tuBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#eef5ea" />
              <stop offset="55%" stopColor="#f5eedf" />
              <stop offset="100%" stopColor="#d4c09c" />
            </linearGradient>
            <linearGradient id="tuPile" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f0d38b" />
              <stop offset="60%" stopColor="#d3a854" />
              <stop offset="100%" stopColor="#a77c33" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#tuBg)" />
          {/* Blue woven drying sheet on yard floor */}
          <polygon points="24,256 68,186 336,186 382,256" fill="#2c6b9e" opacity="0.82" />
          <polygon points="34,250 74,192 330,192 370,250" fill="#4689bd" opacity="0.45" />
          {/* Fine golden Tush Bhusa husk mound */}
          <path d="M52 246 Q142 98 204 102 Q268 106 348 246 Z" fill="url(#tuPile)" />
          {/* Fine grain husk texture */}
          <g fill="#fff5d6" opacity="0.85">
            {Array.from({ length: 36 }).map((_, i) => (
              <ellipse
                key={i}
                cx={92 + ((i * 23) % 216)}
                cy={142 + ((i * 17) % 92)}
                rx="3.2"
                ry="1.5"
                transform={`rotate(${(i * 37) % 180} ${92 + ((i * 23) % 216)} ${142 + ((i * 17) % 92)})`}
              />
            ))}
          </g>
        </svg>
      );
  }
};

export const Truck14TyreGraphic: React.FC<{ label: string }> = ({ label }) => (
  <svg viewBox="0 0 640 380" className="w-full h-full object-cover" role="img" aria-label={label}>
    <defs>
      <linearGradient id="t14Sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9cd0f5" />
        <stop offset="58%" stopColor="#e2f2fc" />
        <stop offset="100%" stopColor="#f6eedc" />
      </linearGradient>
      <linearGradient id="t14Tarp" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2457a6" />
        <stop offset="100%" stopColor="#163b73" />
      </linearGradient>
    </defs>
    <rect width="640" height="380" fill="url(#t14Sky)" />
    {/* Soft clouds */}
    <g fill="#ffffff" opacity="0.78">
      <ellipse cx="120" cy="68" rx="58" ry="20" />
      <ellipse cx="158" cy="62" rx="42" ry="18" />
      <ellipse cx="470" cy="54" rx="68" ry="22" />
      <ellipse cx="520" cy="62" rx="44" ry="16" />
    </g>
    {/* Distant Sahyadri hills & godown */}
    <path d="M0 245 Q130 200 260 232 Q420 198 640 238 L640 265 L0 265 Z" fill="#9bb894" opacity="0.55" />
    <rect x="425" y="168" width="215" height="92" fill="#7c7d78" opacity="0.65" />
    <polygon points="415,170 640,145 640,170" fill="#4f544e" opacity="0.75" />
    {/* Road / depot yard */}
    <rect y="255" width="640" height="125" fill="#5e7f67" />
    <rect y="255" width="640" height="16" fill="#4f6c56" opacity="0.5" />
    {/* Truck Shadow */}
    <ellipse cx="322" cy="316" rx="236" ry="18" fill="#1e3525" opacity="0.45" />
    {/* Loaded golden dry fodder bales topped with blue tarpaulin */}
    <path d="M92 184 Q195 104 378 118 Q418 124 426 184 Z" fill="#d9aa4e" />
    <path d="M88 182 Q195 96 368 112 Q395 116 404 176 L88 182 Z" fill="url(#t14Tarp)" />
    {/* Rope tie lines */}
    <g stroke="#e6d3a7" strokeWidth="2.5" opacity="0.85">
      <line x1="138" y1="138" x2="132" y2="252" />
      <line x1="205" y1="118" x2="202" y2="254" />
      <line x1="278" y1="114" x2="278" y2="254" />
      <line x1="348" y1="118" x2="350" y2="254" />
    </g>
    {/* Heavy wooden cargo body */}
    <rect x="92" y="176" width="322" height="92" rx="4" fill="#8b4f2b" stroke="#5b3117" strokeWidth="3" />
    <line x1="92" y1="206" x2="414" y2="206" stroke="#5b3117" strokeWidth="2" />
    <line x1="92" y1="236" x2="414" y2="236" stroke="#5b3117" strokeWidth="2" />
    {/* Yellow Indian Highway Truck Cabin */}
    <path d="M416 156 L512 156 Q536 156 544 196 L550 268 L416 268 Z" fill="#f3b21a" stroke="#b37807" strokeWidth="3" />
    {/* Crown board */}
    <rect x="424" y="136" width="84" height="20" rx="3" fill="#fff7d6" stroke="#b37807" strokeWidth="2" />
    <text x="466" y="150" textAnchor="middle" fill="#155d2c" fontSize="10" fontWeight="800">ALL INDIA</text>
    {/* Windshield */}
    <path d="M432 168 L516 168 L526 206 L432 206 Z" fill="#325064" />
    <path d="M442 174 L468 174 L454 202 L438 202 Z" fill="#77a6c2" opacity="0.5" />
    {/* Grille & bumper */}
    <rect x="454" y="218" width="84" height="28" rx="3" fill="#2b2d30" />
    <line x1="460" y1="227" x2="532" y2="227" stroke="#9ca3af" strokeWidth="2" />
    <line x1="460" y1="237" x2="532" y2="237" stroke="#9ca3af" strokeWidth="2" />
    <rect x="422" y="256" width="132" height="16" rx="4" fill="#eb7a16" />
    {/* Headlights */}
    <rect x="526" y="226" width="14" height="12" rx="2" fill="#fff6bd" />
    {/* Chassis & 14-tyre multi-axle wheels */}
    <rect x="92" y="268" width="440" height="14" fill="#27272a" />
    {[140, 198, 256, 466].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="292" r="28" fill="#18181b" stroke="#3f3f46" strokeWidth="4" />
        <circle cx={cx} cy="292" r="13" fill="#9ca3af" />
        <circle cx={cx} cy="292" r="5" fill="#18181b" />
      </g>
    ))}
  </svg>
);

export const TruckEicherGraphic: React.FC<{ label: string }> = ({ label }) => (
  <svg viewBox="0 0 640 380" className="w-full h-full object-cover" role="img" aria-label={label}>
    <defs>
      <linearGradient id="teSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9cd0f5" />
        <stop offset="58%" stopColor="#e2f2fc" />
        <stop offset="100%" stopColor="#f3ebd8" />
      </linearGradient>
    </defs>
    <rect width="640" height="380" fill="url(#teSky)" />
    {/* Soft clouds */}
    <g fill="#ffffff" opacity="0.8">
      <ellipse cx="180" cy="60" rx="64" ry="18" />
      <ellipse cx="485" cy="70" rx="54" ry="18" />
    </g>
    {/* Distant hills & rural agro store */}
    <path d="M0 242 Q180 202 360 232 Q510 204 640 236 L640 264 L0 264 Z" fill="#90b088" opacity="0.6" />
    <rect x="24" y="158" width="160" height="98" fill="#d9cab3" stroke="#9e8b70" strokeWidth="2" />
    <polygon points="16,160 192,160 184,142 24,142" fill="#8b4d2b" />
    {/* Road */}
    <rect y="255" width="640" height="125" fill="#5e7f67" />
    <ellipse cx="348" cy="316" rx="205" ry="17" fill="#1e3525" opacity="0.45" />
    {/* Green Eicher farm cargo body with stacked 50 kg fodder sacks */}
    <rect x="268" y="138" width="268" height="128" rx="6" fill="#196e35" stroke="#114b24" strokeWidth="3" />
    {/* Stacked 50 kg white PP bags peeking above slats */}
    <g fill="#f8f6ef" stroke="#cbd5e1" strokeWidth="2">
      <rect x="282" y="114" width="66" height="26" rx="10" />
      <rect x="352" y="114" width="66" height="26" rx="10" />
      <rect x="422" y="114" width="66" height="26" rx="10" />
      <rect x="316" y="96" width="68" height="24" rx="10" />
      <rect x="388" y="96" width="68" height="24" rx="10" />
    </g>
    {/* Horizontal side rails on green body */}
    <g stroke="#114b24" strokeWidth="3">
      <line x1="268" y1="170" x2="536" y2="170" />
      <line x1="268" y1="202" x2="536" y2="202" />
      <line x1="268" y1="234" x2="536" y2="234" />
    </g>
    <text x="402" y="224" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800">
      SHREE SAI FODDER EXPRESS
    </text>
    {/* Yellow Eicher Front Cabin (facing left) */}
    <path d="M148 164 Q158 148 182 148 L266 148 L266 268 L138 268 L142 204 Z" fill="#f5b81d" stroke="#b67d08" strokeWidth="3" />
    {/* Top saffron-white nameplate */}
    <rect x="172" y="128" width="84" height="20" rx="4" fill="#fff7ed" stroke="#eb7a16" strokeWidth="2" />
    <text x="214" y="142" textAnchor="middle" fill="#c2410c" fontSize="10" fontWeight="800">EICHER PRO</text>
    {/* Windshield */}
    <path d="M158 162 L248 162 L248 206 L150 206 Z" fill="#2c495e" />
    <path d="M168 168 L194 168 L184 202 L158 202 Z" fill="#7daac5" opacity="0.5" />
    {/* Grille & bumper */}
    <rect x="148" y="218" width="84" height="26" rx="4" fill="#27272a" />
    <text x="190" y="236" textAnchor="middle" fill="#e5e7eb" fontSize="11" fontWeight="700" letterSpacing="2">EICHER</text>
    <rect x="134" y="254" width="132" height="16" rx="4" fill="#1f2937" />
    <rect x="142" y="230" width="14" height="12" rx="2" fill="#fff6bd" />
    {/* Chassis & wheels */}
    <rect x="150" y="268" width="380" height="14" fill="#27272a" />
    {[222, 456].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="290" r="30" fill="#18181b" stroke="#3f3f46" strokeWidth="4" />
        <circle cx={cx} cy="290" r="14" fill="#9ca3af" />
        <circle cx={cx} cy="290" r="5" fill="#18181b" />
      </g>
    ))}
  </svg>
);
