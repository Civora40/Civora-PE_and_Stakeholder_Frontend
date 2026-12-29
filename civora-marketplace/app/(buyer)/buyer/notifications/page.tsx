'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  EmptyState,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function BuyerNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useMarketplace();
  const items = notifications.filter((n) => n.role === 'mkt_buyer');
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/buyer' }, { label: 'Notifications' }]}
        title="Notifications"
        subtitle="Procurement acknowledgements, new quotations, delivery milestones, and review prompts."
        primaryAction={
          unread > 0 ? (
            <button
              type="button"
              onClick={() => markAllNotificationsRead('mkt_buyer')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
            >
              <CheckCheck className="w-4 h-4 text-[#4FAAA7]" /> Mark all as read ({unread})
            </button>
          ) : undefined
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="You're all caught up"
          description="No buyer procurement notifications right now."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {items.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'bg-white' : 'bg-[#F6F8FB]'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.read && <StatusBadge label="Unread" tone="info" />}
                  <p className="text-sm font-bold text-[#001237]">{n.title}</p>
                </div>
                <p className="text-xs text-slate-600">{n.body}</p>
                <p className="text-[11px] text-slate-400">{formatWatDate(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-white"
                  >
                    Mark read
                  </button>
                )}
                <Link
                  href={n.href}
                  onClick={() => markNotificationRead(n.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
