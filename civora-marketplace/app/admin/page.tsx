'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  Clock,
  ScrollText,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  KpiCard,
  HeroMetricCard,
  DonutBreakdownCard,
  PillBarChartCard,
  SectionCard,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminOverviewPage() {
  const {
    vendors,
    rfqs,
    orders,
    kycApplications,
    moderationQueue,
    auditLogs,
  } = useMarketplace();

  const activeBuyersCount =
    1 + kycApplications.filter((a) => a.role === 'mkt_buyer' && a.status === 'verified').length;
  const activeVendorsCount = vendors.filter((v) => v.verified).length;
  const pendingKyc = kycApplications.filter((a) => a.status === 'submitted_pending_review');
  const openRfqsCount = rfqs.filter((r) =>
    ['submitted', 'acknowledged', 'quoted'].includes(r.status)
  ).length;
  const activeOrdersCount = orders.filter(
    (o) => !['delivered', 'cancelled', 'returned'].includes(o.currentStage)
  ).length;
  const pendingRegistry = moderationQueue.filter(
    (m) => m.status === 'pending' && m.type === 'custom_product'
  );
  const pendingDisputes = moderationQueue.filter(
    (m) => m.status === 'pending' && m.type === 'review_dispute'
  );
  const exceptionOrders = orders.filter((o) =>
    ['delayed', 'dispute', 'returned'].includes(o.currentStage)
  );

  const attentionQueue = [
    ...pendingKyc.map((app) => ({
      id: app.id,
      badge: app.role === 'mkt_vendor' ? 'Vendor KYC' : 'Buyer KYC',
      tone: 'warning' as const,
      ref: app.reference,
      title: `${app.organizationName || app.fullName} — awaiting verification`,
      time: formatWatDate(app.submittedAt),
      href: app.role === 'mkt_vendor' ? '/admin/vendors' : '/admin/buyers',
      cta: 'Review KYC',
    })),
    ...pendingRegistry.map((item) => ({
      id: item.id,
      badge: 'Registry',
      tone: 'info' as const,
      ref: item.id,
      title: item.title,
      time: formatWatDate(item.submittedAt),
      href: '/admin/catalogue',
      cta: 'Moderate item',
    })),
    ...pendingDisputes.map((item) => ({
      id: item.id,
      badge: 'Dispute',
      tone: 'danger' as const,
      ref: item.id,
      title: item.title,
      time: formatWatDate(item.submittedAt),
      href: '/admin/operations',
      cta: 'Investigate',
    })),
    ...exceptionOrders.map((o) => ({
      id: o.id,
      badge: 'Order Exception',
      tone: 'danger' as const,
      ref: o.orderNumber,
      title: `${o.itemsSummary} (${o.currentStage})`,
      time: `ETA ${o.expectedDeliveryDate}`,
      href: '/admin/operations',
      cta: 'Inspect order',
    })),
  ];

  const queueDonut = [
    { label: 'Pending KYC Reviews', count: pendingKyc.length, color: '#001237' },
    { label: 'Registry Moderation', count: pendingRegistry.length, color: '#4FAAA7' },
    { label: 'Review Disputes', count: pendingDisputes.length, color: '#18243D' },
    { label: 'Order Exceptions', count: exceptionOrders.length, color: '#94A3B8' },
  ];

  const stageBars = [
    { label: 'Submitted', value: rfqs.filter((r) => r.status === 'submitted').length },
    { label: 'Ack.', value: rfqs.filter((r) => r.status === 'acknowledged').length },
    { label: 'Quoted', value: rfqs.filter((r) => r.status === 'quoted').length, highlight: true },
    { label: 'Orders', value: activeOrdersCount },
    { label: 'Delivered', value: orders.filter((o) => o.currentStage === 'delivered').length },
    { label: 'Exceptions', value: exceptionOrders.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketplace operations"
        subtitle="Monitor vendor onboarding, catalogue quality and procurement activity."
        secondaryAction={
          <Link
            href="/admin/audit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-[#001237] hover:bg-slate-50"
          >
            <ScrollText className="w-3.5 h-3.5 text-[#4FAAA7]" /> Audit Logs
          </Link>
        }
        primaryAction={
          <Link
            href="/admin/vendors"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#4FAAA7]" /> Review KYC Queue ({pendingKyc.length})
          </Link>
        }
      />

      {/* Reference-Style Asymmetric Bento KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Active buyers / vendors"
          value={`${activeBuyersCount} / ${activeVendorsCount}`}
          badge="Verified"
          subtext="Scoped marketplace accounts"
          href="/admin/vendors"
          linkLabel="Directory"
          tone="teal"
        />
        <KpiCard
          label="Open RFQs"
          value={openRfqsCount}
          badge="Active"
          subtext="Submitted, ack & quoted"
          href="/admin/operations"
          linkLabel="Monitor"
          tone="default"
        />
        <KpiCard
          label="Active orders"
          value={activeOrdersCount}
          badge={`${pendingRegistry.length} registry`}
          subtext="Confirmed & in fulfilment"
          href="/admin/catalogue"
          linkLabel="Catalogue"
          tone="success"
        />
        <HeroMetricCard
          label="Pending Governance Queue"
          value={`${attentionQueue.length} item${attentionQueue.length === 1 ? '' : 's'}`}
          subtext={`${pendingKyc.length} KYC approval(s), ${pendingRegistry.length} registry item(s), ${pendingDisputes.length} dispute(s)`}
          href="/admin/vendors"
          linkLabel="Open approval queue"
          icon={<ShieldCheck className="w-4 h-4" />}
        />
      </div>

      {/* Middle Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <DonutBreakdownCard
            title="Attention Queue Mix"
            centerLabel="Pending items"
            items={queueDonut}
          />
        </div>
        <div className="lg:col-span-7">
          <PillBarChartCard
            title="Procurement Activity by Stage"
            subtitle="Real stage counts across current marketplace RFQs and orders."
            badge="Audited View"
            bars={stageBars}
          />
        </div>
      </div>

      {/* Requires Attention Queue */}
      <SectionCard
        title="Requires attention"
        subtitle="Pending KYC verifications, unlisted product registry suggestions, disputes, and order exceptions."
      >
        {attentionQueue.length === 0 ? (
          <p className="text-xs text-slate-500">All operational queues are clear.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {attentionQueue.map((item) => (
              <div
                key={item.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={item.badge} tone={item.tone} />
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      {item.ref}
                    </span>
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.time}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#001237] truncate">
                    {item.title}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237]"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Signature Dark-Header Recent Administrative Activity Table */}
      <SectionCard
        title="Recent Administrative Activity"
        subtitle="Append-only audit trail of marketplace decisions (no private data dumps or raw secrets)."
        action={
          <Link
            href="/admin/audit"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237]"
          >
            <span>Full Audit Log</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#001237] text-white text-[11px] font-semibold">
                <th className="py-3 pl-4 pr-3 rounded-l-xl">Date &amp; Time (WAT)</th>
                <th className="py-3 px-3">Actor</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-3">Target / Reference</th>
                <th className="py-3 pl-3 pr-4 rounded-r-xl">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {auditLogs.slice(0, 6).map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F4F6F9]/70 transition-colors">
                  <td className="py-3.5 pl-4 pr-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {formatWatDate(entry.timestamp)}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-[#001237] whitespace-nowrap">
                    {entry.actor}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <StatusBadge label={entry.action} tone="info" />
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-[#001237] block">{entry.target}</span>
                    <span className="font-mono text-[11px] text-slate-400">{entry.reference}</span>
                  </td>
                  <td className="py-3.5 pl-3 pr-4 text-slate-600 max-w-xs truncate" title={entry.reason}>
                    {entry.reason || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
