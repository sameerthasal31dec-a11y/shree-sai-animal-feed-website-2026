import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, ExternalLink, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { COPY } from '../data/defaults';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildMapsExternalUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  clampString,
  CONTACT_NUMBERS,
  FIELD_LIMITS,
  generateSafeDocId,
  PHONE_REGEX,
  PRIMARY_WHATSAPP,
} from '../lib/utils';
import { Language, StockItem } from '../types';

interface ContactSectionProps {
  lang: Language;
  stockItems: StockItem[];
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang, stockItems }) => {
  const t = COPY[lang];
  const defaultProduct =
    stockItems.length > 0
      ? lang === 'mr'
        ? stockItems[0].nameMr
        : stockItems[0].nameEn
      : lang === 'mr'
        ? 'सोयाबीन भुसा'
        : 'Soybean Husk';

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [product, setProduct] = useState(defaultProduct);
  const [quantity, setQuantity] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (stockItems.length > 0) {
      const matched = stockItems.find(
        (item) => item.nameMr === product || item.nameEn === product
      );
      if (matched) {
        setProduct(lang === 'mr' ? matched.nameMr : matched.nameEn);
      } else if (!product) {
        setProduct(lang === 'mr' ? stockItems[0].nameMr : stockItems[0].nameEn);
      }
    }
  }, [lang, stockItems, product]);

  const buildFormWhatsAppText = () => {
    const lines = [
      lang === 'mr'
        ? 'नमस्कार श्री साई ॲनिमल फीड कंपनी, मला होलसेल दराची चौकशी करायची आहे:'
        : 'Hello Shree Sai Animal Feed Company, I would like a wholesale rate enquiry:',
      customerName ? `${lang === 'mr' ? 'नाव/फार्म' : 'Name/Farm'}: ${customerName}` : '',
      phone ? `${lang === 'mr' ? 'मोबाईल' : 'Phone'}: ${phone}` : '',
      product ? `${lang === 'mr' ? 'उत्पादन' : 'Product'}: ${product}` : '',
      quantity ? `${lang === 'mr' ? 'प्रमाण' : 'Quantity'}: ${quantity}` : '',
      city ? `${lang === 'mr' ? 'शहर/जिल्हा' : 'City/District'}: ${city}` : '',
      message ? `${lang === 'mr' ? 'संदेश' : 'Message'}: ${message}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitted(false);

    const cleanName = clampString(customerName, FIELD_LIMITS.enquiryName);
    const cleanPhone = clampString(phone, FIELD_LIMITS.phone);
    const cleanProduct = clampString(product || defaultProduct, FIELD_LIMITS.enquiryProduct);
    const cleanQty = clampString(quantity, FIELD_LIMITS.enquiryQuantity);
    const cleanCity = clampString(city, FIELD_LIMITS.enquiryCity);
    const cleanMessage = clampString(message, FIELD_LIMITS.enquiryMessage);

    if (!cleanName || cleanPhone.length < 7 || !PHONE_REGEX.test(cleanPhone)) {
      setErrorMsg(t.formValidationError);
      return;
    }

    setSubmitting(true);
    const enquiryId = generateSafeDocId('enq');
    const path = `enquiries/${enquiryId}`;
    try {
      await setDoc(doc(db, 'enquiries', enquiryId), {
        customerName: cleanName,
        phone: cleanPhone,
        product: cleanProduct,
        quantity: cleanQty,
        city: cleanCity,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setCustomerName('');
      setPhone('');
      setQuantity('');
      setCity('');
      setMessage('');
    } catch (error) {
      setErrorMsg(
        lang === 'mr'
          ? 'चौकशी पाठवताना अडचण आली. कृपया थेट व्हॉट्सॲपवर पाठवा.'
          : 'Could not save enquiry right now. Please send directly via WhatsApp.'
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Contact Numbers + Sangamner Map Card */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-sm font-bold text-[#eb7a16] mb-2">
                {t.contactKicker}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#14532d] leading-tight mb-3">
                {t.contactTitle}
              </h2>
              <p className="text-base text-slate-600">{t.contactSubtitle}</p>
            </div>

            {/* Phone Numbers Panel */}
            <div className="rounded-2xl bg-[#eef7f0] border border-[#dcece1] p-5 sm:p-6">
              <h3 className="text-base font-extrabold text-[#14532d] mb-4">
                {t.contactNumbersTitle}
              </h3>
              <div className="space-y-3">
                {CONTACT_NUMBERS.map((entry) => (
                  <div
                    key={entry.number}
                    className="bg-white rounded-xl border border-[#e3efe7] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-lg font-extrabold font-tabular text-[#14532d]">
                        {entry.number}
                      </p>
                      {entry.isPrimaryWhatsApp && (
                        <p className="text-xs font-bold text-[#eb7a16]">
                          {t.primaryWhatsAppLabel}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {entry.isPrimaryWhatsApp && (
                        <a
                          href={buildWhatsAppUrl(entry.number)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#eb7a16] text-white text-xs font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>{t.whatsappNow}</span>
                        </a>
                      )}
                      <a
                        href={buildTelUrl(entry.number)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] transition-colors whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{t.stockCall}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Location & Sangamner Map Embed Card */}
            <div className="rounded-2xl bg-white border border-[#dcece1] overflow-hidden shadow-xs">
              <div className="p-5 flex items-start justify-between gap-4 border-b border-[#eaf3ed]">
                <div className="flex items-start gap-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#fff4e8] text-[#eb7a16] shrink-0">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#196e35]">
                      {t.locationCardTitle}
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                      {t.locationCardPrimary}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.locationCardSecondary}
                    </p>
                  </div>
                </div>
                <a
                  href={buildMapsExternalUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#196e35] hover:text-[#eb7a16] transition-colors whitespace-nowrap shrink-0 mt-1"
                >
                  <span>{t.openInMaps}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="h-64 w-full bg-[#eef7f0]">
                <iframe
                  title="Sangamner, Ahilyanagar, Maharashtra Map"
                  src="https://www.google.com/maps?q=Sangamner,+Maharashtra+422605,+India&z=13&output=embed"
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Deep Green Wholesale Enquiry Form */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#196e35] text-white p-7 sm:p-9 shadow-md">
              <h3 className="text-2xl font-extrabold text-white mb-6">
                {t.formTitle}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-bold text-[#d8f1e0] mb-1.5"
                    >
                      {t.formNameLabel}
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.enquiryName}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.formNamePlaceholder}
                      className="w-full rounded-xl bg-[#13592a] border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#ffad52]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-xs font-bold text-[#d8f1e0] mb-1.5"
                    >
                      {t.formPhoneLabel}
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      required
                      maxLength={FIELD_LIMITS.phone}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.formPhonePlaceholder}
                      className="w-full rounded-xl bg-[#13592a] border border-white/20 px-4 py-3 text-sm font-tabular text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#ffad52]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enquiry-product"
                      className="block text-xs font-bold text-[#d8f1e0] mb-1.5"
                    >
                      {t.formProductLabel}
                    </label>
                    <select
                      id="enquiry-product"
                      value={product}
                      onChange={(e) => setProduct(e.target.value)}
                      className="w-full rounded-xl bg-[#13592a] border border-white/20 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#ffad52]"
                    >
                      {stockItems.map((item) => {
                        const label = lang === 'mr' ? item.nameMr : item.nameEn;
                        return (
                          <option key={item.id} value={label} className="bg-[#14532d] text-white">
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="enquiry-qty"
                      className="block text-xs font-bold text-[#d8f1e0] mb-1.5"
                    >
                      {t.formQtyLabel}
                    </label>
                    <input
                      id="enquiry-qty"
                      type="text"
                      maxLength={FIELD_LIMITS.enquiryQuantity}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder={t.formQtyPlaceholder}
                      className="w-full rounded-xl bg-[#13592a] border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#ffad52]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-city"
                    className="block text-xs font-bold text-[#d8f1e0] mb-1.5"
                  >
                    {t.formCityLabel}
                  </label>
                  <input
                    id="enquiry-city"
                    type="text"
                    maxLength={FIELD_LIMITS.enquiryCity}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t.formCityPlaceholder}
                    className="w-full rounded-xl bg-[#13592a] border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#ffad52]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-msg"
                    className="block text-xs font-bold text-[#d8f1e0] mb-1.5"
                  >
                    {t.formMsgLabel}
                  </label>
                  <textarea
                    id="enquiry-msg"
                    rows={4}
                    maxLength={FIELD_LIMITS.enquiryMessage}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.formMsgPlaceholder}
                    className="w-full rounded-xl bg-[#13592a] border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#ffad52] resize-y"
                  />
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-xl bg-[#7f1d1d]/70 border border-red-300/30 px-4 py-2.5 text-xs font-semibold text-red-100"
                  >
                    {errorMsg}
                  </p>
                )}

                {submitted && (
                  <p
                    role="status"
                    className="rounded-xl bg-[#0e4420] border border-[#6ee7b7]/40 px-4 py-3 text-xs font-semibold text-[#d1fae5] flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#6ee7b7] shrink-0" />
                    <span>{t.formSuccess}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#14532d] text-sm font-bold hover:bg-[#f0faf3] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? t.formSubmitting : t.formSubmitBtn}</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(PRIMARY_WHATSAPP, buildFormWhatsAppText())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#eb7a16] text-white text-sm font-bold hover:bg-[#d96b0c] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.formWhatsAppBtn}</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
