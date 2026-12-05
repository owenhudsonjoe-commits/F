import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  LayoutDashboard,
  Link2,
  Menu,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  ACCOUNT_PROFILE,
  AffiliateRecord,
  DECEMBER_PERFORMANCE_DATA,
  INITIAL_AFFILIATES,
} from './data/affiliatesData';
import { MonthlyPerformanceChart } from './components/MonthlyPerformanceChart';
import { AffiliationLinkPanel } from './components/AffiliationLinkPanel';
import { AffiliatesCommissionTable } from './components/AffiliatesCommissionTable';

type NavSection = 'overview' | 'analytics' | 'links' | 'affiliates';

const STREAM_SOURCES = [
  'Pro Tournament Portal Pack',
  'eSports.web development Guild Plan',
  'Overlay SDK License',
  'Team CMS Annual Subscription',
  'Bracket Engine Pro Tier',
  'Match Analytics Node',
];

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [accountBalance, setAccountBalance] = useState<number>(ACCOUNT_PROFILE.initialBalance);
  const [liveSessionCommission, setLiveSessionCommission] = useState<number>(0);
  const [liveSessionConversions, setLiveSessionConversions] = useState<number>(0);
  const [activeAffiliateCount, setActiveAffiliateCount] = useState<number>(
    ACCOUNT_PROFILE.activeAffiliateCount
  );

  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>(INITIAL_AFFILIATES);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [isLiveStreamActive, setIsLiveStreamActive] = useState<boolean>(true);
  const [latestStreamBanner, setLatestStreamBanner] = useState<string | null>(null);

  const triggerCommissionEvent = useCallback((targetAffiliateId?: string) => {
    setAffiliates((prev) => {
      const candidates = targetAffiliateId
        ? prev.filter((a) => a.id === targetAffiliateId)
        : prev.filter((a) => a.status === 'Active');
      const pool = candidates.length > 0 ? candidates : prev;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      if (!chosen) return prev;

      const amount = Number((18 + Math.random() * 58).toFixed(2));
      const source = STREAM_SOURCES[Math.floor(Math.random() * STREAM_SOURCES.length)];
      const eventId = `ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      setHighlightedId(chosen.id);
      setLatestStreamBanner(`${chosen.name} (${chosen.channel}) · +$${amount.toFixed(2)} · Just now`);
      setLiveSessionCommission((s) => Number((s + amount).toFixed(2)));
      setLiveSessionConversions((c) => c + 1);

      return prev.map((item) => {
        if (item.id === chosen.id) {
          return {
            ...item,
            conversions: item.conversions + 1,
            totalCommission: Number((item.totalCommission + amount).toFixed(2)),
            lastCommissionAmount: amount,
            lastUpdatedSecondsAgo: 0,
            recentEvents: [
              { id: eventId, amount, source, timeLabel: 'Just now' },
              ...item.recentEvents,
            ].slice(0, 6),
          };
        }
        return item;
      });
    });
  }, []);

  // Age timestamps every second and emit automatic real-time commission ticks when live stream is active
  useEffect(() => {
    const ageInterval = window.setInterval(() => {
      setAffiliates((prev) =>
        prev.map((a) => ({
          ...a,
          lastUpdatedSecondsAgo: a.lastUpdatedSecondsAgo + 1,
        }))
      );
    }, 1000);

    return () => window.clearInterval(ageInterval);
  }, []);

  useEffect(() => {
    if (!isLiveStreamActive) return;
    const streamInterval = window.setInterval(() => {
      triggerCommissionEvent();
    }, 4500);
    return () => window.clearInterval(streamInterval);
  }, [isLiveStreamActive, triggerCommissionEvent]);

  // Clear row highlight after 1.1s
  useEffect(() => {
    if (!highlightedId) return;
    const timeout = window.setTimeout(() => setHighlightedId(null), 1100);
    return () => window.clearTimeout(timeout);
  }, [highlightedId]);

  const handleSettleLiveEarnings = () => {
    if (liveSessionCommission <= 0) return;
    setAccountBalance((prev) => Number((prev + liveSessionCommission).toFixed(2)));
    setLiveSessionCommission(0);
  };

  const handleExportCsv = () => {
    const header = [
      'Affiliate Name',
      'Handle',
      'Channel',
      'Referral Code',
      'Conversions',
      'Rate (%)',
      'Total Commission (USD)',
      'Status',
    ];
    const rows = affiliates.map((a) => [
      a.name,
      a.handle,
      a.channel,
      a.referralCode,
      String(a.conversions),
      String(a.commissionRate),
      a.totalCommission.toFixed(2),
      a.status,
    ]);
    const csvContent = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nexora-affiliates-report-dec-2026.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const mtdBaseConversions = DECEMBER_PERFORMANCE_DATA.filter((d) => d.isActual).reduce(
    (sum, d) => sum + d.conversions,
    0
  );

  const navItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'analytics', label: 'Performance Chart', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'links', label: 'Link & Verification', icon: <Link2 className="w-4 h-4" /> },
    { id: 'affiliates', label: 'Affiliates Ledger', icon: <Users className="w-4 h-4" /> },
  ];

  const sectionBreadcrumb: Record<NavSection, string> = {
    overview: 'Dashboard Overview',
    analytics: 'Current Month Performance (Dec 2026)',
    links: 'Affiliation & 4h Unaffiliation Verification',
    affiliates: 'Registered Affiliates & Live Commissions',
  };

  return (
    <div className="min-h-screen bg-[#060708] text-[#F1F5F9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#0A0B0D] border-r border-[#20232B] sticky top-0 h-screen justify-between">
        <div>
          {/* Brand Zone */}
          <div className="h-16 px-6 flex items-center gap-3 border-b border-[#20232B]">
            <svg
              viewBox="0 0 28 28"
              className="w-7 h-7 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="1.5"
                y="1.5"
                width="25"
                height="25"
                rx="6"
                stroke="#00D4FF"
                strokeWidth="1.5"
                fill="#0D141C"
              />
              <path
                d="M8.5 19.5V8.5L19.5 19.5V8.5"
                stroke="#00D4FF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0">
              Nexora
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#151921] text-[#00D4FF] border border-[#00D4FF]/35'
                      : 'text-[#8D939E] hover:text-[#F8FAFC] hover:bg-[#121419] border border-transparent'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Account Summary (Neon Blue Monogram Emblem — No Photo) */}
        <div className="p-4 border-t border-[#20232B]">
          <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#121316] border border-[#252830]">
            <div className="w-10 h-10 rounded-lg bg-[#08090B] border border-[#00D4FF]/60 shadow-[0_0_12px_rgba(0,212,255,0.18)] flex items-center justify-center text-xs font-mono font-bold text-[#00D4FF] shrink-0">
              AK
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#F8FAFC] truncate">
                {ACCOUNT_PROFILE.name}
              </div>
              <div className="text-xs text-[#8D939E] truncate">
                Account #{ACCOUNT_PROFILE.accountId}
              </div>
            </div>
          </div>
          <div className="mt-3 px-1 text-xs text-[#6B7280] leading-relaxed">
            Affiliated with <span className="text-[#D1D5DB]">{ACCOUNT_PROFILE.affiliationOrg}</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 lg:hidden flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-64 bg-[#0A0B0D] border-r border-[#20232B] h-full flex flex-col justify-between p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#20232B]">
                <span className="font-display text-lg font-bold text-[#F8FAFC]">Nexora</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#8D939E] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      activeNav === item.id
                        ? 'bg-[#151921] text-[#00D4FF] border border-[#00D4FF]/35'
                        : 'text-[#8D939E] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <div className="text-xs text-[#8D939E] pt-4 border-t border-[#20232B]">
              {ACCOUNT_PROFILE.name} · #{ACCOUNT_PROFILE.accountId}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, Account & 1 Primary Action on right */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 bg-[#0A0B0D] border-b border-[#20232B] flex items-center justify-between gap-8 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#8D939E] whitespace-nowrap">Nexora Affiliation System</span>
              <span className="text-[#4B5563]" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-[#F8FAFC] truncate">
                {sectionBreadcrumb[activeNav]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5 text-xs text-[#D1D5DB] whitespace-nowrap shrink-0">
              <span className="font-medium text-[#F8FAFC]">{ACCOUNT_PROFILE.name}</span>
              <span aria-hidden="true" className="text-[#4B5563]">
                ·
              </span>
              <span className="font-mono text-[#00D4FF] tabular-nums">
                $
                {accountBalance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15171C] border border-[#2A2D36] text-[#F8FAFC] hover:border-[#00D4FF]/60 hover:text-[#00D4FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </header>

        {/* Viewport Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Primary Account & KPI Strip */}
          {activeNav !== 'affiliates' && (
            <section
              aria-label="Account summary and key metrics"
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
            >
              {/* KPI 1: Account Holder (Neon Blue Emblem, No Girl Profile Pic) */}
              <div className="bg-[#121316] border border-[#252830] rounded-xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-[#08090B] border border-[#00D4FF]/65 shadow-[0_0_16px_rgba(0,212,255,0.2)] flex items-center justify-center text-sm font-mono font-bold text-[#00D4FF] shrink-0">
                  AK
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-[#8D939E] block">Account Holder</span>
                  <div className="text-lg font-display font-semibold text-[#F8FAFC] truncate mt-0.5">
                    {ACCOUNT_PROFILE.name}
                  </div>
                  <div className="text-xs text-[#00D4FF] inline-flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Verified · #{ACCOUNT_PROFILE.accountId}</span>
                  </div>
                </div>
              </div>

              {/* KPI 2: Account Balance ($27,435.91) */}
              <div className="bg-[#121316] border border-[#252830] rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#8D939E]">Account Balance</span>
                  <Wallet className="w-4 h-4 text-[#00D4FF]" />
                </div>
                <div className="text-2xl font-mono font-bold text-[#F8FAFC] tabular-nums tracking-tight mt-1.5">
                  $
                  {accountBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#00D4FF] tabular-nums">
                    +${liveSessionCommission.toFixed(2)} live session
                  </span>
                  {liveSessionCommission > 0 && (
                    <button
                      type="button"
                      onClick={handleSettleLiveEarnings}
                      className="text-[#00D4FF] hover:underline font-medium cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Settle
                    </button>
                  )}
                </div>
              </div>

              {/* KPI 3: Active Affiliate Count */}
              <div className="bg-[#121316] border border-[#252830] rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#8D939E]">Active Affiliates</span>
                  <Users className="w-4 h-4 text-[#00D4FF]" />
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-1.5">
                  <span className="text-2xl font-mono font-bold text-[#F8FAFC] tabular-nums tracking-tight">
                    {activeAffiliateCount.toLocaleString('en-US')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveAffiliateCount((c) => c + 1)}
                    className="text-xs text-[#00D4FF] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    + Register
                  </button>
                </div>
                <div className="mt-1.5 text-xs text-[#8D939E] font-mono tabular-nums">
                  {ACCOUNT_PROFILE.verifiedAffiliates.toLocaleString()} verified ·{' '}
                  {ACCOUNT_PROFILE.onboardingAffiliates} onboarding
                </div>
              </div>

              {/* KPI 4: Current Month Conversions (No "Monthly Earning" or "Spending") */}
              <div className="bg-[#121316] border border-[#252830] rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#8D939E]">December 2026 Conversions</span>
                  <BarChart3 className="w-4 h-4 text-[#00D4FF]" />
                </div>
                <div className="text-2xl font-mono font-bold text-[#00D4FF] tabular-nums tracking-tight mt-1.5">
                  {(mtdBaseConversions + liveSessionConversions).toLocaleString('en-US')}
                </div>
                <div className="mt-1.5 text-xs text-[#8D939E] font-mono tabular-nums">
                  18% avg rate · +28.4% vs Nov
                </div>
              </div>
            </section>
          )}

          {/* Main Dashboard View */}
          {activeNav === 'overview' && (
            <>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                <div className="xl:col-span-7">
                  <MonthlyPerformanceChart
                    data={DECEMBER_PERFORMANCE_DATA}
                    liveDeltaCommission={liveSessionCommission}
                    liveDeltaConversions={liveSessionConversions}
                  />
                </div>
                <div className="xl:col-span-5">
                  <AffiliationLinkPanel />
                </div>
              </div>

              <AffiliatesCommissionTable
                affiliates={affiliates}
                highlightedId={highlightedId}
                isLiveStreamActive={isLiveStreamActive}
                onToggleLiveStream={() => setIsLiveStreamActive((v) => !v)}
                onTriggerCommission={triggerCommissionEvent}
                latestStreamBanner={latestStreamBanner}
              />
            </>
          )}

          {/* Focused Monthly Performance View */}
          {activeNav === 'analytics' && (
            <MonthlyPerformanceChart
              data={DECEMBER_PERFORMANCE_DATA}
              liveDeltaCommission={liveSessionCommission}
              liveDeltaConversions={liveSessionConversions}
            />
          )}

          {/* Focused Link & Verification View */}
          {activeNav === 'links' && (
            <div className="max-w-2xl">
              <AffiliationLinkPanel />
            </div>
          )}

          {/* Focused Affiliates Ledger View */}
          {activeNav === 'affiliates' && (
            <AffiliatesCommissionTable
              affiliates={affiliates}
              highlightedId={highlightedId}
              isLiveStreamActive={isLiveStreamActive}
              onToggleLiveStream={() => setIsLiveStreamActive((v) => !v)}
              onTriggerCommission={triggerCommissionEvent}
              latestStreamBanner={latestStreamBanner}
            />
          )}
        </main>
      </div>
    </div>
  );
}
