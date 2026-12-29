'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  FileText,
  Store,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { PublicHeroFrame } from '@/components/layout/PublicHeroFrame';

type InquiryTopic =
  | 'buyer_support'
  | 'vendor_onboarding'
  | 'catalogue_custom'
  | 'report_concern';

export default function ContactPage() {
  const { protectedHref } = useMarketplace();
  const [topic, setTopic] = useState<InquiryTopic>('buyer_support');
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [reference, setReference] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message before submitting.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="w-full pb-12">
      <PublicHeroFrame
        imageSrc="/images/hero_tower.jpg"
        imageAlt="Civora Marketplace Procurement Support"
        eyebrow="Support & Enquiries"
        titleLine1="Your Next Project"
        titleLine2="Starts Here."
        subtitle="Reach our procurement operations team for buyer assistance, vendor onboarding requirements, custom catalogue requests, or to report a concern."
        metaLeft="[ BUYER & VENDOR SUPPORT ]"
        metaRight="[ PREVIEW ENQUIRY WORKFLOW ]"
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">

      {/* Section [02] — Exact Ferrovant Section 07 2-Column Contact Split */}
      <section className="space-y-8">
        <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
          <span>{'// LET’S BUILD SOMETHING GREAT'}</span>
          <span>[ 02 ]</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column (~42%): Stacked #EEF2F7 Info Cards + Soft Teal Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
                How Can We Help Your Site Team?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Select a self-service shortcut below or submit an enquiry directly to our marketplace operations team.
              </p>
            </div>

            <div className="space-y-3">
              <Link
                href={protectedHref('/buyer/rfqs/new', 'buyer')}
                className="group bg-[#EEF2F7] hover:bg-[#E5ECF5] rounded-2xl p-4 flex items-center gap-4 transition-colors"
              >
                <span className="w-11 h-11 rounded-xl bg-[#001237] text-[#D8F2F0] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500">
                    NEED MATERIAL PRICING?
                  </p>
                  <p className="text-sm font-semibold text-[#001237] group-hover:text-[#3B68DE]">
                    Create a Request for Quotation →
                  </p>
                </div>
              </Link>

              <Link
                href={protectedHref('/vendor', 'vendor')}
                className="group bg-[#EEF2F7] hover:bg-[#E5ECF5] rounded-2xl p-4 flex items-center gap-4 transition-colors"
              >
                <span className="w-11 h-11 rounded-xl bg-[#001237] text-[#D8F2F0] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500">
                    SUPPLY ON CIVORA
                  </p>
                  <p className="text-sm font-semibold text-[#001237] group-hover:text-[#3B68DE]">
                    Explore Vendor Portal &amp; Onboarding →
                  </p>
                </div>
              </Link>

              <Link
                href="/#faq"
                className="group bg-[#EEF2F7] hover:bg-[#E5ECF5] rounded-2xl p-4 flex items-center gap-4 transition-colors"
              >
                <span className="w-11 h-11 rounded-xl bg-[#001237] text-[#D8F2F0] flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500">
                    COMMON QUESTIONS
                  </p>
                  <p className="text-sm font-semibold text-[#001237] group-hover:text-[#3B68DE]">
                    Read Marketplace FAQs →
                  </p>
                </div>
              </Link>
            </div>

            {/* Soft Teal Notice Card (no invented phone/email) */}
            <div className="bg-[#D8F2F0] rounded-2xl p-6 space-y-2.5 text-[#001237]">
              <div className="flex items-center gap-2 text-sm font-bold">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Official Contact Details</span>
              </div>
              <p className="text-xs leading-relaxed text-[#001237]/85">
                Official Civora Marketplace support email, office address, and support hours will be published here once confirmed by stakeholders.
              </p>
            </div>
          </div>

          {/* Right Column (~58%): Elevated White Form Card */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
            <div>
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#001237]">
                Send an Enquiry
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Complete the fields below so we can route your request to the right desk.
              </p>
            </div>

            {submitted ? (
              <div role="status" className="bg-[#D8F2F0] border border-[#4FAAA7] rounded-2xl p-6 space-y-4 text-[#001237]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold">Preview enquiry captured locally</p>
                    <p className="text-xs leading-relaxed text-[#001237]/85">
                      Thank you, <strong>{fullName}</strong>. In this Phase 01 preview build, external email dispatch is disabled. Once live support endpoints are configured, your enquiry will be routed automatically.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                    setReference('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#001237] text-white"
                >
                  Submit another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="contact-topic" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                    Enquiry Topic *
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                    className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                  >
                    <option value="buyer_support">Buyer Procurement &amp; RFQ Support</option>
                    <option value="vendor_onboarding">Vendor Onboarding &amp; Verification</option>
                    <option value="catalogue_custom">Catalogue &amp; Custom Material Request</option>
                    <option value="report_concern">Report a Concern or Dispute</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-org" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                      Company / Project
                    </label>
                    <input
                      id="contact-org"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-email" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-ref" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                      RFQ / Order / Vendor Code
                    </label>
                    <input
                      id="contact-ref"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="e.g. RFQ-2026-0139"
                      className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your procurement question, vendor onboarding inquiry, or concern..."
                    className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-between pl-6 pr-2 py-2 rounded-xl bg-[#001237] text-white text-sm font-semibold hover:bg-[#18243D] transition-colors group"
                >
                  <span>Send Your Enquiry</span>
                  <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
