import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Pause,
  Play,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { AffiliateRecord, AffiliateStatus } from '../data/affiliatesData';

interface AffiliatesCommissionTableProps {
  affiliates: AffiliateRecord[];
  highlightedId: string | null;
  isLiveStreamActive: boolean;
  onToggleLiveStream: () => void;
  onTriggerCommission: (affiliateId?: string) => void;
  latestStreamBanner: string | null;
}

function formatAgo(seconds: number): string {
  if (seconds < 5) return 'Just now';
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export const AffiliatesCommissionTable: React.FC<AffiliatesCommissionTableProps> = ({
  affiliates,
  highlightedId,
  isLiveStreamActive,
  onToggleLiveStream,
  onTriggerCommission,
  latestStreamBanner,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AffiliateStatus>('All');
  const [sortBy, setSortBy] = useState<'commission' | 'conversions' | 'recent'>('commission');
  const [selectedAffiliate, setSelectedAffiliate] = useState<AffiliateRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredAffiliates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return affiliates
      .filter((aff) => {
        if (statusFilter !== 'All' && aff.status !== statusFilter) return false;
        if (!q) return true;
        return (
          aff.name.toLowerCase().includes(q) ||
          aff.handle.toLowerCase().includes(q) ||
          aff.channel.toLowerCase().includes(q) ||
          aff.referralCode.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'commission') return b.totalCommission - a.totalCommission;
        if (sortBy === 'conversions') return b.conversions - a.conversions;
        return a.lastUpdatedSecondsAgo - b.lastUpdatedSecondsAgo;
      });
  }, [affiliates, searchQuery, statusFilter, sortBy]);

  const activeAffiliateView = selectedAffiliate
    ? affiliates.find((a) => a.id === selectedAffiliate.id) ?? selectedAffiliate
    : null;

  const totalRosterCommission = useMemo(
    () => affiliates.reduce((sum, a) => sum + a.totalCommission, 0),
    [affiliates]
  );

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard permission failure
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <section className="bg-[#121316] border border-[#252830] rounded-xl overflow-hidden">
      {/* Header & Real-time Feed Toolbar */}
      <div className="p-6 border-b border-[#20232B] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
              Registered Affiliates · Real-Time Commission Tracking
            </h2>
            <span className="text-xs font-mono text-[#00D4FF] tabular-nums">
              Ledger Total: $
              {totalRosterCommission.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <p className="text-xs text-[#8D939E] mt-1">
            {latestStreamBanner
              ? `Latest Conversion: ${latestStreamBanner}`
              : 'Live commission feed tracking conversions, rates, and payouts across registered partners'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLiveStream}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isLiveStreamActive
                ? 'bg-[#171A21] text-[#00D4FF] border-[#00D4FF]/40 hover:bg-[#1E222B]'
                : 'bg-[#17191E] text-[#9CA3AF] border-[#2C303A] hover:text-[#F8FAFC]'
            }`}
          >
            {isLiveStreamActive ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Live Feed Active
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Resume Live Feed
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTriggerCommission()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#00D4FF] text-[#060708] hover:bg-[#38DEFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Commission
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="px-6 py-3.5 bg-[#0C0D10] border-b border-[#20232B] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search affiliate name, channel, or referral code..."
            className="w-full bg-[#08090B] border border-[#252830] focus:border-[#00D4FF] focus:outline-none rounded-lg pl-9 pr-3 py-2 text-xs text-[#F8FAFC] placeholder-[#6B7280] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter Buttons */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#08090B] border border-[#252830] rounded-lg">
            {(['All', 'Active', 'Pending', 'Flagged'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#171B22] text-[#00D4FF]'
                    : 'text-[#8D939E] hover:text-[#F8FAFC]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <select
            aria-label="Sort affiliates"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'commission' | 'conversions' | 'recent')}
            className="bg-[#08090B] border border-[#252830] focus:border-[#00D4FF] focus:outline-none rounded-lg px-3 py-1.5 text-xs text-[#D1D5DB] cursor-pointer"
          >
            <option value="commission">Sort: Highest Earned</option>
            <option value="conversions">Sort: Most Conversions</option>
            <option value="recent">Sort: Most Recent</option>
          </select>
        </div>
      </div>

      {/* High-Density Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#20232B] text-xs text-[#8D939E] font-medium bg-[#0D0E12]">
              <th className="py-3 px-6">Affiliate Partner</th>
              <th className="py-3 px-4">Channel / Program</th>
              <th className="py-3 px-4 text-right">Conversions</th>
              <th className="py-3 px-4 text-right">Rate</th>
              <th className="py-3 px-4 text-right">Latest Tick</th>
              <th className="py-3 px-4 text-right">Total Commission</th>
              <th className="py-3 px-4">Last Activity</th>
              <th className="py-3 px-6 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B1E25] text-sm">
            {filteredAffiliates.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 px-6 text-center text-xs text-[#8D939E]">
                  No registered affiliates match your current filter.
                </td>
              </tr>
            ) : (
              filteredAffiliates.map((aff) => {
                const isHighlighted = highlightedId === aff.id;
                return (
                  <tr
                    key={aff.id}
                    onClick={() => setSelectedAffiliate(aff)}
                    className={`transition-colors cursor-pointer ${
                      isHighlighted ? 'bg-[#00D4FF]/10' : 'hover:bg-[#17191F]'
                    }`}
                  >
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <div className="font-medium text-[#F8FAFC]">{aff.name}</div>
                      <div className="text-xs text-[#8D939E] font-mono">
                        {aff.handle} · {aff.referralCode}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#D1D5DB] whitespace-nowrap">
                      {aff.channel}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#E5E7EB] tabular-nums whitespace-nowrap">
                      {aff.conversions.toLocaleString('en-US')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#9CA3AF] tabular-nums whitespace-nowrap">
                      {aff.commissionRate}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#00D4FF] tabular-nums whitespace-nowrap">
                      +${aff.lastCommissionAmount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-sm font-semibold text-[#F8FAFC] tabular-nums whitespace-nowrap">
                      $
                      {aff.totalCommission.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-[#8D939E] tabular-nums whitespace-nowrap">
                      {formatAgo(aff.lastUpdatedSecondsAgo)}
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      {aff.status === 'Active' && (
                        <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-[#00D4FF]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active
                        </span>
                      )}
                      {aff.status === 'Pending' && (
                        <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-[#D1D5DB]">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      )}
                      {aff.status === 'Flagged' && (
                        <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-[#6B7280]">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Flagged
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Selected Affiliate Slide-Over Inspection Drawer */}
      {activeAffiliateView && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex justify-end"
          onClick={() => setSelectedAffiliate(null)}
        >
          <div
            className="w-full max-w-md bg-[#121316] border-l border-[#252830] h-full p-6 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#20232B]">
                <div>
                  <h3 className="text-xl font-semibold text-[#F8FAFC]">
                    {activeAffiliateView.name}
                  </h3>
                  <p className="text-xs font-mono text-[#8D939E] mt-1">
                    {activeAffiliateView.handle} · {activeAffiliateView.channel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAffiliate(null)}
                  aria-label="Close affiliate inspector"
                  className="p-2 rounded-lg text-[#8D939E] hover:text-[#F8FAFC] hover:bg-[#1B1E25] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 py-5 border-b border-[#20232B]">
                <div>
                  <span className="text-xs text-[#8D939E] block">Total Earned</span>
                  <span className="text-xl font-mono font-semibold text-[#00D4FF] tabular-nums mt-1 block">
                    $
                    {activeAffiliateView.totalCommission.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#8D939E] block">Conversions & Rate</span>
                  <span className="text-xl font-mono font-semibold text-[#F8FAFC] tabular-nums mt-1 block">
                    {activeAffiliateView.conversions} · {activeAffiliateView.commissionRate}%
                  </span>
                </div>
              </div>

              <div className="py-5 border-b border-[#20232B]">
                <span className="text-xs text-[#8D939E] block mb-2">Affiliate Referral Code</span>
                <div className="flex items-center justify-between gap-2 bg-[#08090B] border border-[#252830] rounded-lg px-3.5 py-2.5">
                  <code className="text-xs font-mono text-[#F8FAFC]">
                    {activeAffiliateView.referralCode}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeAffiliateView.referralCode)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#00D4FF] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedCode === activeAffiliateView.referralCode ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="py-5">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-[#00D4FF]" />
                  <h4 className="text-sm font-semibold text-[#F8FAFC]">
                    Recent Commission Stream
                  </h4>
                </div>
                <div className="divide-y divide-[#20232B]">
                  {activeAffiliateView.recentEvents.map((ev) => (
                    <div key={ev.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-medium text-[#E5E7EB]">{ev.source}</div>
                        <div className="text-xs text-[#6B7280] font-mono mt-0.5">
                          {ev.timeLabel}
                        </div>
                      </div>
                      <div className="text-sm font-mono font-semibold text-[#00D4FF] tabular-nums">
                        +${ev.amount.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#20232B] flex items-center gap-3">
              <button
                type="button"
                onClick={() => onTriggerCommission(activeAffiliateView.id)}
                className="flex-1 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#00D4FF] text-[#060708] hover:bg-[#38DEFF] transition-colors cursor-pointer"
              >
                Simulate Live Commission
              </button>
              <button
                type="button"
                onClick={() => setSelectedAffiliate(null)}
                className="px-4 py-2.5 text-xs font-medium rounded-lg bg-[#181A1F] border border-[#2C303A] text-[#D1D5DB] hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
