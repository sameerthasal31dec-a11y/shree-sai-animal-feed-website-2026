import React from 'react';
import { Star } from 'lucide-react';
import { Language } from '../types';

interface ReviewsSectionProps {
  lang: Language;
}

interface GoogleReview {
  id: string;
  name: string;
  initials: string;
  rating: number;
  reviewText?: string;
  roleLabelEn: string;
  roleLabelMr: string;
  timeAgoEn: string;
  timeAgoMr: string;
}

const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: 'tushar-bhangare',
    name: 'Tushar Bhangare',
    initials: 'TB',
    rating: 5,
    reviewText: 'Great visit to your office sir 🙂',
    roleLabelEn: 'Verified Google Review',
    roleLabelMr: 'प्रमाणित गुगल रिव्ह्यू',
    timeAgoEn: 'Google Review · 4 years ago',
    timeAgoMr: 'गुगल रिव्ह्यू · ४ वर्षांपूर्वी',
  },
  {
    id: 'aditya-badhe',
    name: 'Aditya Badhe',
    initials: 'AB',
    rating: 5,
    roleLabelEn: 'Google Reviewer',
    roleLabelMr: 'गुगल रिव्ह्यूअर',
    timeAgoEn: 'Google Review · 4 years ago',
    timeAgoMr: 'गुगल रिव्ह्यू · ४ वर्षांपूर्वी',
  },
  {
    id: 'supriya-lakkam',
    name: 'Supriya Lakkam',
    initials: 'SL',
    rating: 5,
    roleLabelEn: 'Google Reviewer',
    roleLabelMr: 'गुगल रिव्ह्यूअर',
    timeAgoEn: 'Google Review · 5 years ago',
    timeAgoMr: 'गुगल रिव्ह्यू · ५ वर्षांपूर्वी',
  },
  {
    id: 'amruta-jadhav',
    name: 'Amruta Jadhav',
    initials: 'AJ',
    rating: 5,
    roleLabelEn: 'Google Reviewer',
    roleLabelMr: 'गुगल रिव्ह्यूअर',
    timeAgoEn: 'Google Review · 5 years ago',
    timeAgoMr: 'गुगल रिव्ह्यू · ५ वर्षांपूर्वी',
  },
];

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.56-5.15 3.56-8.66z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
    />
  </svg>
);

const StarRow: React.FC<{ count: number; size?: 'sm' | 'md' }> = ({ count, size = 'sm' }) => (
  <div
    className="inline-flex items-center gap-0.5"
    aria-label={`${count} out of 5 stars`}
  >
    {Array.from({ length: count }).map((_, idx) => (
      <Star
        key={idx}
        className={`${
          size === 'md' ? 'w-5 h-5' : 'w-4 h-4'
        } fill-[#f59e0b] text-[#f59e0b]`}
      />
    ))}
  </div>
);

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ lang }) => {
  const isMr = lang === 'mr';

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="bg-white py-20 lg:py-24 border-b border-[#e5f1e9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header + Google Rating Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[#eb7a16] mb-2">
              {isMr ? 'ग्राहक अभिप्राय' : 'Customer Reviews'}
            </p>
            <h2
              id="reviews-heading"
              className="text-3xl sm:text-4xl font-extrabold text-[#14532d] leading-tight mb-3"
            >
              {isMr ? 'आमचे ग्राहक काय म्हणतात' : 'What Our Customers Say'}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {isMr
                ? 'ग्राहकांचा विश्वास. गुणवत्तेची हमी.'
                : 'Trusted by customers. Committed to quality.'}
            </p>
          </div>

          {/* Google 5.0/5 Rating Summary Block */}
          <div
            itemScope
            itemType="https://schema.org/AggregateRating"
            className="rounded-2xl bg-[#f5faf6] border border-[#d8eadf] px-6 py-4 flex items-center gap-4 shrink-0 shadow-2xs"
          >
            <meta itemProp="ratingValue" content="5.0" />
            <meta itemProp="bestRating" content="5" />
            <meta itemProp="reviewCount" content="4" />

            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white border border-[#e3efe7] shrink-0">
              <GoogleMark className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-2xl font-extrabold font-tabular text-[#14532d]">
                  5.0
                </span>
                <span className="text-xs font-semibold font-tabular text-slate-400">
                  / 5
                </span>
                <StarRow count={5} size="md" />
              </div>
              <p className="text-xs font-semibold text-slate-600 mt-1">
                {isMr
                  ? 'गुगल रेटिंग · ४ रिव्ह्यूवर आधारित'
                  : 'Google Rating · Based on 4 Google reviews'}
              </p>
            </div>
          </div>
        </div>

        {/* 4 Authentic Google Review Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GOOGLE_REVIEWS.map((review) => {
            const hasQuote = Boolean(review.reviewText);
            return (
              <article
                key={review.id}
                itemScope
                itemType="https://schema.org/Review"
                className={`rounded-2xl p-6 border transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between ${
                  hasQuote
                    ? 'bg-[#f6fbf7] border-[#cce4d4] shadow-sm'
                    : 'bg-white border-[#e2efe6] shadow-2xs hover:shadow-sm'
                }`}
              >
                <div>
                  {/* Reviewer Header */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          hasQuote
                            ? 'bg-[#196e35] text-white'
                            : 'bg-[#eaf5ee] text-[#14532d]'
                        }`}
                        aria-hidden="true"
                      >
                        {review.initials}
                      </div>
                      <div className="min-w-0">
                        <h3
                          itemProp="author"
                          className="text-base font-extrabold text-[#14532d] truncate"
                        >
                          {review.name}
                        </h3>
                        <p className="text-xs font-medium text-slate-500">
                          {isMr ? review.roleLabelMr : review.roleLabelEn}
                        </p>
                      </div>
                    </div>
                    <GoogleMark className="w-4 h-4 shrink-0 mt-1" />
                  </div>

                  {/* Star Rating */}
                  <div
                    itemProp="reviewRating"
                    itemScope
                    itemType="https://schema.org/Rating"
                    className="mb-4"
                  >
                    <meta itemProp="ratingValue" content={String(review.rating)} />
                    <meta itemProp="bestRating" content="5" />
                    <StarRow count={review.rating} size="sm" />
                  </div>

                  {/* Written Review — ONLY rendered when genuine review text exists */}
                  {hasQuote && (
                    <blockquote
                      itemProp="reviewBody"
                      className="text-[15px] font-semibold text-slate-800 leading-relaxed mb-5"
                    >
                      &ldquo;{review.reviewText}&rdquo;
                    </blockquote>
                  )}
                </div>

                {/* Unboxed Review Source & Time Metadata */}
                <div className="pt-4 border-t border-[#e6f1e9]">
                  <p className="text-xs font-medium text-slate-500">
                    {isMr ? review.timeAgoMr : review.timeAgoEn}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
