'use client';

import React, { useState } from 'react';
import { Search, ScrollText } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  EmptyState,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function AdminAuditLogsPage() {
  const { auditLogs } = useMarketplace();
  const [query, setQuery] = useState('');

  const filtered = auditLogs.filter((entry) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      entry.actor.toLowerCase().includes(q) ||
      entry.action.toLowerCase().includes(q) ||
      entry.target.toLowerCase().includes(q) ||
      entry.reference.toLowerCase().includes(q) ||
      (entry.reason || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Operations', href: '/admin' }, { label: 'Audit Logs' }]}
        title="Audit logs"
        subtitle="Append-only record of KYC approvals, moderation decisions, fulfilment updates, and policy changes. No deletion controls exist."
      />

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by actor, action, reference, or reason..."
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#001237]"
        />
      </div>

      <SectionCard title={`Audit entries (${filtered.length})`}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<ScrollText className="w-6 h-6" />}
            title="No matching audit entries"
            description="Adjust your search term to inspect earlier events."
          />
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Timestamp (WAT)</th>
                  <th className="py-2.5 pr-3">Actor</th>
                  <th className="py-2.5 pr-3">Action</th>
                  <th className="py-2.5 pr-3">Target / Ref</th>
                  <th className="py-2.5">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {formatWatDate(entry.timestamp)}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#001237] whitespace-nowrap">
                      {entry.actor}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <StatusBadge label={entry.action} tone="info" />
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-semibold text-[#001237] block">{entry.target}</span>
                      <span className="font-mono text-[11px] text-slate-500">{entry.reference}</span>
                    </td>
                    <td className="py-3 text-slate-600 max-w-xs">{entry.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
