'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Lock,
  Building2,
  Store,
  FileCheck,
  Clock,
  Users,
  Layers,
  LogOut,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    adminEmail,
    signOutAdmin,
    kycApplications,
    reviewKycApplication,
    moderationQueue,
    decideModerationItem,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'kyc' | 'moderation'>('kyc');
  const [roleFilter, setRoleFilter] = useState<'all' | 'mkt_buyer' | 'mkt_vendor'>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'submitted_pending_review' | 'verified' | 'rejected'
  >('all');
  const [kycReasons, setKycReasons] = useState<Record<string, string>>({});
  const [modReasons, setModReasons] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);

  const pendingKycCount = kycApplications.filter(
    (a) => a.status === 'submitted_pending_review'
  ).length;
  const approvedBuyersCount = kycApplications.filter(
    (a) => a.role === 'mkt_buyer' && a.status === 'verified'
  ).length;
  const approvedVendorsCount = kycApplications.filter(
    (a) => a.role === 'mkt_vendor' && a.status === 'verified'
  ).length;
  const pendingModCount = moderationQueue.filter((m) => m.status === 'pending').length;

  const visibleKyc = kycApplications.filter((app) => {
    if (roleFilter !== 'all' && app.role !== roleFilter) return false;
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    return true;
  });

  const handleKycDecision = (kycId: string, name: string, decision: 'verified' | 'rejected') => {
    const customReason = (kycReasons[kycId] || '').trim();
    if (decision === 'rejected' && !customReason) {
      setBanner({
        tone: 'error',
        text: 'Audit policy requires a written reason when rejecting a KYC application.',
      });
      return;
    }
    const finalReason =
      customReason || 'Identity & business credentials verified by Marketplace Admin.';
    reviewKycApplication(kycId, decision, finalReason);
    setBanner({
      tone: 'success',
      text:
        decision === 'verified'
          ? `Approved ${name}. Their Buyer/Vendor workspace is now unlocked.`
          : `Rejected ${name} with audit reason logged.`,
    });
  };

  const handleModerationDecision = (id: string, status: 'approved' | 'rejected') => {
    const reason = (modReasons[id] || '').trim();
    if (!reason) {
      setBanner({
        tone: 'error',
        text: 'Audit policy requires a mandatory written decision reason before approving or rejecting.',
      });
      return;
    }
    decideModerationItem(id, status, reason);
    setBanner({
      tone: 'success',
      text: `Moderation item marked as ${status}.`,
    });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Admin Header */}
      <section className="bg-[#001237] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#4FAAA7]">
            {'// CIVORA MARKETPLACE ADMIN CONSOLE'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-['Encode_Sans_Condensed',sans-serif] flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-[#4FAAA7]" aria-hidden="true" />
            <span>Admin Dashboard — KYC Approvals &amp; Moderation</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/75 max-w-2xl">
            Review pending Buyer and Vendor KYC applications to unlock workspace access, moderate custom catalogue items, and adjudicate disputes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {adminEmail && (
            <span className="px-3 py-2 rounded-xl text-xs font-mono bg-white/10 border border-white/15 text-[#D8F2F0]">
              {adminEmail}
            </span>
          )}
          <Link
            href="/kyc/pending"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#D8F2F0] text-[#001237] hover:bg-[#4FAAA7] transition-colors"
          >
            Applicant Pending View
          </Link>
          <button
            type="button"
            onClick={() => {
              signOutAdmin();
              router.push('/admin/login');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/25 text-white hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </section>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending KYC Approvals
          </span>
          <p className="text-3xl font-extrabold text-[#001237] mt-1">{pendingKycCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#4FAAA7]" /> Approved Buyers
          </span>
          <p className="text-3xl font-extrabold text-emerald-700 mt-1">{approvedBuyersCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-[#3B68DE]" /> Approved Vendors
          </span>
          <p className="text-3xl font-extrabold text-emerald-700 mt-1">{approvedVendorsCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#001237]" /> Catalogue / Disputes
          </span>
          <p className="text-3xl font-extrabold text-[#001237] mt-1">{pendingModCount}</p>
        </div>
      </div>

      {/* Main Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kyc'}
            onClick={() => setActiveTab('kyc')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'kyc'
                ? 'bg-[#001237] text-white'
                : 'text-slate-600 hover:text-[#001237]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Buyer &amp; Vendor KYC ({kycApplications.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'moderation'}
            onClick={() => setActiveTab('moderation')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'moderation'
                ? 'bg-[#001237] text-white'
                : 'text-slate-600 hover:text-[#001237]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Catalogue &amp; Dispute Moderation ({moderationQueue.length})</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          role={banner.tone === 'error' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
            banner.tone === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 1: BUYER & VENDOR KYC APPROVAL QUEUE                          */}
      {/* ================================================================= */}
      {activeTab === 'kyc' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by role">
              {(
                [
                  { id: 'all', label: 'All Roles' },
                  { id: 'mkt_buyer', label: 'Buyers' },
                  { id: 'mkt_vendor', label: 'Vendors' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleFilter(r.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    roleFilter === r.id
                      ? 'bg-[#001237] text-white'
                      : 'bg-[#EEF2F7] text-[#001237] hover:bg-[#D8F2F0]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
              {(
                [
                  { id: 'all', label: 'All Statuses' },
                  { id: 'submitted_pending_review', label: 'Pending' },
                  { id: 'verified', label: 'Approved' },
                  { id: 'rejected', label: 'Rejected' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    statusFilter === s.id
                      ? 'bg-[#4FAAA7] text-[#001237]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {visibleKyc.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No KYC applications match the selected filters.
            </div>
          ) : (
            <div className="space-y-4">
              {visibleKyc.map((app) => {
                const isVendor = app.role === 'mkt_vendor';
                const isPending = app.status === 'submitted_pending_review';
                return (
                  <div
                    key={app.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-600">
                            {app.reference}
                          </span>
                          <StatusBadge
                            label={isVendor ? 'Vendor KYC' : 'Buyer KYC'}
                            tone={isVendor ? 'purple' : 'info'}
                          />
                          <StatusBadge
                            label={
                              app.status === 'verified'
                                ? 'Approved'
                                : app.status === 'rejected'
                                  ? 'Rejected'
                                  : 'Pending Approval'
                            }
                            tone={
                              app.status === 'verified'
                                ? 'success'
                                : app.status === 'rejected'
                                  ? 'danger'
                                  : 'warning'
                            }
                            icon={
                              app.status === 'verified'
                                ? 'verified'
                                : app.status === 'rejected'
                                  ? 'error'
                                  : 'clock'
                            }
                          />
                        </div>
                        <h2 className="text-lg font-bold text-[#001237]">
                          {app.organizationName || app.fullName || 'New Marketplace Applicant'}
                        </h2>
                        <p className="text-xs text-slate-600">
                          Applicant: <strong>{app.fullName || '—'}</strong> • {app.email || '—'} •{' '}
                          {app.phone || '—'}
                        </p>
                      </div>

                      {app.submittedAt && (
                        <span className="text-[11px] font-mono text-slate-500 shrink-0">
                          Submitted:{' '}
                          {new Date(app.submittedAt).toLocaleString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>

                    {/* Credentials Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F6F8FB] border border-slate-200/70 rounded-xl p-3.5 text-xs">
                      <div>
                        <span className="text-slate-500 block">Location</span>
                        <strong className="text-[#001237]">
                          {app.locality}, {app.state}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Government ID</span>
                        <strong className="text-[#001237]">{app.idType}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">
                          {isVendor ? 'CAC / TIN' : 'Professional / CAC'}
                        </span>
                        <strong className="font-mono text-[#001237]">
                          {isVendor
                            ? `${app.cacNumber || '—'}${app.tinNumber ? ` • ${app.tinNumber}` : ''}`
                            : app.professionalId || 'Not supplied'}
                        </strong>
                      </div>
                    </div>

                    {/* Attached Docs */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-600">Documents:</span>
                      {app.uploadedDocs.map((doc) => (
                        <span
                          key={doc}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF2F7] text-[#001237] font-medium"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-emerald-700" /> {doc}
                        </span>
                      ))}
                    </div>

                    {/* Admin Decision Controls */}
                    {isPending ? (
                      <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-slate-100">
                        <input
                          value={kycReasons[app.id] || ''}
                          onChange={(e) =>
                            setKycReasons((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          placeholder="Audit note (optional for approval, required for rejection)..."
                          className="flex-1 px-3.5 py-2.5 text-xs bg-[#F6F8FB] border border-slate-200 rounded-xl"
                        />
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleKycDecision(
                                app.id,
                                app.organizationName || app.fullName || app.reference,
                                'verified'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Approve Account
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleKycDecision(
                                app.id,
                                app.organizationName || app.fullName || app.reference,
                                'rejected'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-700 text-white hover:bg-rose-800"
                          >
                            <XCircle className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs font-semibold text-slate-700 pt-2 border-t border-slate-100">
                        Audit decision note:{' '}
                        <span className="font-normal">{app.reviewReason}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: CATALOGUE & DISPUTE MODERATION                             */}
      {/* ================================================================= */}
      {activeTab === 'moderation' && (
        <div className="space-y-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 text-xs text-indigo-950 flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-700 shrink-0" />
            <span>
              <strong>Integrity Safeguard:</strong> Moderators can approve/reject registry items and annotate disputed reviews, but direct editing of vendor reliability scores is strictly prohibited.
            </span>
          </div>

          {moderationQueue.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={
                        item.type === 'custom_product'
                          ? 'Custom Product Registry'
                          : item.type === 'vendor_approval'
                            ? 'Vendor Verification'
                            : 'Review Dispute'
                      }
                      tone="info"
                    />
                    <StatusBadge
                      label={item.status}
                      tone={
                        item.status === 'approved'
                          ? 'success'
                          : item.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    />
                  </div>
                  <h2 className="text-base font-bold text-[#001237] mt-1.5">{item.title}</h2>
                  <p className="text-xs text-slate-500">
                    {item.subtitle} • Submitted by {item.submittedBy}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-700 bg-[#F6F8FB] border border-slate-100 rounded-xl p-3">
                {item.details}
              </p>

              {item.status === 'pending' ? (
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <input
                    value={modReasons[item.id] || ''}
                    onChange={(e) =>
                      setModReasons((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Enter mandatory audit reason for decision..."
                    className="flex-1 px-3 py-2 text-xs bg-[#F6F8FB] border border-slate-200 rounded-xl"
                  />
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleModerationDecision(item.id, 'approved')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerationDecision(item.id, 'rejected')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-700 text-white hover:bg-rose-800"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs font-semibold text-slate-700">
                  Audit decision reason:{' '}
                  <span className="font-normal">{item.decisionReason}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
