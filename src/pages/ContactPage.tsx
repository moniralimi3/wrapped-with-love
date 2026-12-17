import React, { useState } from 'react';
import { CheckCircle2, MapPin, MessageCircle, Clock } from 'lucide-react';
import { isPlaceholderWhatsApp, VALIDATION_RULES } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { createInquiry } from '../services/firestoreService';

export function ContactPage() {
  const { settings, openWhatsAppComposer, backendConnected } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a subject for your message.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter your message (at least 5 characters).');
      return;
    }

    if (!backendConnected) {
      setError(
        'Backend is not configured. Please use the WhatsApp button to send your inquiry directly.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await createInquiry({
        fullName,
        phone,
        email,
        subject,
        message,
      });
      setSubmitted(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      console.error('Failed to submit inquiry:', err);
      setError('Unable to send inquiry right now. Please try again or reach us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#A66D6C] mb-2">Get in Touch</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333] text-balance">
          Contact Us
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#665C5E] leading-relaxed">
          Have a question about custom gift boxes, campus deliveries, or pre-order
          timing in Bangladesh? Send us an inquiry or message us directly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#C58B8A]/20 p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F8DCE5] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6 text-[#A66D6C]" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#333333]">
                Inquiry Sent
              </h2>
              <p className="text-sm text-[#665C5E] max-w-md mx-auto">
                Thank you for contacting MAYARA. Our team has received your message and
                will get back to you soon.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-xl bg-[#C58B8A] text-white text-sm font-medium hover:bg-[#A66D6C] transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#333333]">
                Send an Inquiry
              </h2>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-900"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Full Name <span className="text-[#A66D6C]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={VALIDATION_RULES.MAX_NAME_LENGTH}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Phone Number <span className="text-[#A66D6C]">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Email (Optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Subject <span className="text-[#A66D6C]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={VALIDATION_RULES.MAX_SUBJECT_LENGTH}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Delivery question"
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Message <span className="text-[#A66D6C]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  maxLength={VALIDATION_RULES.MAX_INQUIRY_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your gift request or question..."
                  className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-[#C58B8A]/20 p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#333333]">
              Direct Channels
            </h2>

            <div className="space-y-4 text-sm text-[#665C5E]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C58B8A] shrink-0 mt-1" />
                <div>
                  <strong className="text-[#333333] block">Service Area</strong>
                  Online Gift Boutique · Delivering across Bangladesh
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C58B8A] shrink-0 mt-1" />
                <div>
                  <strong className="text-[#333333] block">Order Model</strong>
                  Pre-order / Made after Order · Delivery charges separate
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0 mt-1" />
                <div>
                  <strong className="text-[#333333] block">WhatsApp Ordering</strong>
                  <p className="text-xs text-[#665C5E] mt-0.5 mb-3">
                    {isPlaceholderWhatsApp(settings.whatsappNumber)
                      ? `Configurable placeholder (${settings.whatsappNumber}). Set your business WhatsApp number in Admin → Settings.`
                      : `Configured WhatsApp: +${settings.whatsappNumber}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => openWhatsAppComposer()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25D366] text-white text-xs font-semibold hover:bg-[#1FB858] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp Composer</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
