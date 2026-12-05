import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FastForward,
  Link2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { ACCOUNT_PROFILE } from '../data/affiliatesData';

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
const STORAGE_KEY = 'nexora_unaffiliation_sessions_v1';

interface UnaffiliationEntry {
  id: string;
  url: string;
  startedAt: number;
  expiresAt: number;
  usageCount: number;
  expired: boolean;
}

function formatCountdown(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.ceil(msRemaining / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatClockTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const AffiliationLinkPanel: React.FC = () => {
  const [copiedAffiliation, setCopiedAffiliation] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [entries, setEntries] = useState<UnaffiliationEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UnaffiliationEntry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return [];
  });
  const [activeId, setActiveId] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UnaffiliationEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].id;
      }
    } catch {
      // Ignore
    }
    return null;
  });

  // Live tick for verification countdown
  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      setEntries((prev) =>
        prev.map((item) => {
          if (!item.expired && currentTime >= item.expiresAt) {
            return {
              ...item,
              expired: true,
              usageCount: Math.max(item.usageCount, 4),
            };
          }
          return item;
        })
      );
    }, 250);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors
    }
  }, [entries]);

  const activeEntry = entries.find((e) => e.id === activeId) ?? entries[0] ?? null;

  const handleCopyAffiliationLink = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_PROFILE.affiliationLink);
      setCopiedAffiliation(true);
      window.setTimeout(() => setCopiedAffiliation(false), 2000);
    } catch {
      setCopiedAffiliation(true);
      window.setTimeout(() => setCopiedAffiliation(false), 2000);
    }
  };

  const registerUnaffiliationLink = (rawLink: string) => {
    const trimmed = rawLink.trim();
    if (!trimmed) return;

    const currentTime = Date.now();
    setNow(currentTime);

    setEntries((prev) => {
      const existing = prev.find((item) => item.url.toLowerCase() === trimmed.toLowerCase());
      if (existing) {
        const isAlreadyExpired = existing.expired || currentTime >= existing.expiresAt;
        const nextCount = existing.usageCount + 1;
        const updated: UnaffiliationEntry = {
          ...existing,
          usageCount: nextCount,
          expired: isAlreadyExpired,
        };
        setActiveId(existing.id);
        return [updated, ...prev.filter((item) => item.id !== existing.id)];
      }

      const newEntry: UnaffiliationEntry = {
        id: `unaff-${currentTime}`,
        url: trimmed,
        startedAt: currentTime,
        expiresAt: currentTime + FOUR_HOURS_MS,
        usageCount: 1,
        expired: false,
      };
      setActiveId(newEntry.id);
      return [newEntry, ...prev].slice(0, 5);
    });

    setInputValue(trimmed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerUnaffiliationLink(inputValue);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted && pasted.trim()) {
      e.preventDefault();
      registerUnaffiliationLink(pasted);
    }
  };

  const handleFastForwardExpiry = () => {
    if (!activeEntry) return;
    const targetTime = Date.now() + 3000;
    setEntries((prev) =>
      prev.map((item) =>
        item.id === activeEntry.id
          ? {
              ...item,
              expiresAt: targetTime,
              expired: false,
              usageCount: Math.max(item.usageCount, 3),
            }
          : item
      )
    );
  };

  const handleResetActive = () => {
    if (!activeEntry) {
      setInputValue('');
      return;
    }
    setEntries((prev) => prev.filter((item) => item.id !== activeEntry.id));
    setActiveId(null);
    setInputValue('');
  };

  const remainingMs = activeEntry ? Math.max(0, activeEntry.expiresAt - now) : 0;
  const isExpired = activeEntry ? activeEntry.expired || remainingMs <= 0 : false;
  const progressRatio = activeEntry
    ? isExpired
      ? 0
      : Math.min(1, Math.max(0, remainingMs / FOUR_HOURS_MS))
    : 0;

  return (
    <section className="bg-[#121316] border border-[#252830] rounded-xl p-6 flex flex-col justify-between h-full">
      {/* Top Section: Link Interest Option (Affiliation) */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
            Link Interest Option
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00D4FF]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Affiliation
          </span>
        </div>

        <p className="text-sm text-[#D1D5DB] mt-2">
          Affiliated with{' '}
          <span className="text-[#00D4FF] font-semibold">{ACCOUNT_PROFILE.affiliationOrg}</span>
        </p>

        {/* Affiliation Link Display */}
        <div className="mt-3.5 flex items-center gap-2 bg-[#08090B] border border-[#252830] rounded-lg px-3.5 py-2.5">
          <Link2 className="w-4 h-4 text-[#00D4FF] shrink-0" />
          <code className="text-xs font-mono text-[#E5E7EB] truncate flex-1">
            {ACCOUNT_PROFILE.affiliationLink}
          </code>
          <button
            type="button"
            onClick={handleCopyAffiliationLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#181A1F] text-[#00D4FF] border border-[#00D4FF]/35 hover:bg-[#1E222A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedAffiliation ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Link
              </>
            )}
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-[#8D939E]">
          <span>Partner Handle: {ACCOUNT_PROFILE.name} · 18% Base Commission Tier</span>
          <button
            type="button"
            onClick={() => registerUnaffiliationLink(ACCOUNT_PROFILE.affiliationLink)}
            className="inline-flex items-center gap-1 text-[#00D4FF] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Test in unaffiliation</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Hairline Section Divider */}
      <div className="my-5 border-t border-[#20232B]" />

      {/* Bottom Section: Paste Unaffiliation Link & 4-Hour Verification Countdown */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="unaffiliation-link-input"
              className="text-base font-semibold text-[#F8FAFC] tracking-tight"
            >
              Paste Unaffiliation Link
            </label>
            <span className="text-xs text-[#8D939E] font-mono">4h Verification Window</span>
          </div>
          <p className="text-xs text-[#8D939E] mt-1">
            Paste any link below to run the 4-hour unaffiliation timer and verification countdown.
          </p>

          <form onSubmit={handleSubmit} className="mt-3 flex flex-col sm:flex-row gap-2">
            <input
              id="unaffiliation-link-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPaste={handlePaste}
              placeholder="Paste unaffiliation link (e.g. https://...)"
              className="flex-1 min-w-0 bg-[#08090B] border border-[#252830] focus:border-[#00D4FF] focus:outline-none rounded-lg px-3.5 py-2.5 text-xs font-mono text-[#F8FAFC] placeholder-[#6B7280] transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#00D4FF] text-[#060708] hover:bg-[#38DEFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Verify Link
            </button>
          </form>
        </div>

        {/* Countdown Verification Display */}
        {activeEntry ? (
          <div className="mt-4 bg-[#0A0B0E] border border-[#252830] rounded-lg p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {isExpired ? (
                  <AlertTriangle className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-[#00D4FF] shrink-0" />
                )}
                <span
                  className={`text-xs font-semibold ${
                    isExpired ? 'text-[#F8FAFC]' : 'text-[#00D4FF]'
                  }`}
                >
                  {isExpired
                    ? 'Link expired — used many times'
                    : 'Unaffiliation Verification Countdown'}
                </span>
              </div>

              <span className="text-xs font-mono text-[#8D939E] shrink-0">
                {isExpired ? 'Used many times' : `Uses: ${activeEntry.usageCount}`}
              </span>
            </div>

            {/* Active Link Echo */}
            <div className="mt-2 text-xs font-mono text-[#9CA3AF] truncate" title={activeEntry.url}>
              {activeEntry.url}
            </div>

            {/* Large Tabular Countdown Clock */}
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div
                className={`text-3xl font-mono font-bold tracking-tight tabular-nums ${
                  isExpired ? 'text-[#6B7280]' : 'text-[#F8FAFC]'
                }`}
              >
                {isExpired ? '00:00:00' : formatCountdown(remainingMs)}
              </div>
              <div className="text-right text-xs text-[#8D939E] font-mono tabular-nums">
                {isExpired ? (
                  <span className="text-[#D1D5DB]">4h Window Expired</span>
                ) : (
                  <span>Expires {formatClockTime(activeEntry.expiresAt)}</span>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 h-1.5 w-full bg-[#181A1F] rounded-full overflow-hidden">
              <div
                className={`h-full transition-transform duration-300 origin-left ${
                  isExpired ? 'bg-[#374151]' : 'bg-[#00D4FF]'
                }`}
                style={{
                  transform: `scaleX(${isExpired ? 1 : progressRatio})`,
                }}
              />
            </div>

            {/* Utility Controls for Verification Testing */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6B7280]">
                {isExpired
                  ? `Session closed after 4 hours · Recorded ${activeEntry.usageCount} uses`
                  : `${Math.round(progressRatio * 100)}% of 4-hour verification window remaining`}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {!isExpired && (
                  <button
                    type="button"
                    onClick={handleFastForwardExpiry}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#D1D5DB] bg-[#181A1F] border border-[#2C303A] hover:border-[#00D4FF]/50 hover:text-[#00D4FF] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FastForward className="w-3 h-3" />
                    Simulate 4h End
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetActive}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#9CA3AF] bg-[#181A1F] border border-[#2C303A] hover:text-[#F8FAFC] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 bg-[#0A0B0E] border border-dashed border-[#2A2D36] rounded-lg p-4 text-center">
            <p className="text-xs text-[#8D939E]">
              No unaffiliation link queued. Paste any URL above to run the 4-hour (04:00:00)
              countdown for verification.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
