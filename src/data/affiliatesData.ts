export type AffiliateStatus = 'Active' | 'Pending' | 'Flagged';

export interface AffiliateRecord {
  id: string;
  name: string;
  handle: string;
  channel: string;
  conversions: number;
  commissionRate: number;
  totalCommission: number;
  lastCommissionAmount: number;
  lastUpdatedSecondsAgo: number;
  status: AffiliateStatus;
  referralCode: string;
  recentEvents: {
    id: string;
    amount: number;
    source: string;
    timeLabel: string;
  }[];
}

export interface DailyPerformancePoint {
  day: number;
  dateLabel: string;
  commission: number;
  conversions: number;
  clicks: number;
  isActual: boolean;
  prevMonthCommission: number;
}

export const ACCOUNT_PROFILE = {
  name: 'Ayesha Khan',
  role: 'Principal Network Partner',
  accountId: 'NX-8841',
  initialBalance: 27435.91,
  activeAffiliateCount: 1284,
  verifiedAffiliates: 1242,
  onboardingAffiliates: 42,
  affiliationOrg: 'eSports.web development',
  affiliationLink: 'https://nexora.esportsweb.dev/aff/ayesha-khan-nx94',
};

export const INITIAL_AFFILIATES: AffiliateRecord[] = [
  {
    id: 'aff-01',
    name: 'Zainab Raza',
    handle: '@zainab.dev',
    channel: 'eSports.web development',
    conversions: 148,
    commissionRate: 18,
    totalCommission: 6420.50,
    lastCommissionAmount: 64.80,
    lastUpdatedSecondsAgo: 4,
    status: 'Active',
    referralCode: 'NX-ZAINAB-18',
    recentEvents: [
      { id: 'ev-101', amount: 64.80, source: 'Pro Tournament Portal Pack', timeLabel: '4s ago' },
      { id: 'ev-102', amount: 42.00, source: 'Web Guild Starter Plan', timeLabel: '12m ago' },
      { id: 'ev-103', amount: 88.50, source: 'Enterprise League Suite', timeLabel: '47m ago' },
    ],
  },
  {
    id: 'aff-02',
    name: 'Tariq Mahmood',
    handle: '@tariq_builds',
    channel: 'Arena Streaming Hub',
    conversions: 124,
    commissionRate: 16,
    totalCommission: 5185.25,
    lastCommissionAmount: 48.50,
    lastUpdatedSecondsAgo: 18,
    status: 'Active',
    referralCode: 'NX-TARIQ-16',
    recentEvents: [
      { id: 'ev-201', amount: 48.50, source: 'Overlay SDK License', timeLabel: '18s ago' },
      { id: 'ev-202', amount: 36.00, source: 'Bracket Engine Pro', timeLabel: '25m ago' },
    ],
  },
  {
    id: 'aff-03',
    name: 'Elena Rostova',
    handle: '@erostova_ux',
    channel: 'eSports.web development',
    conversions: 109,
    commissionRate: 18,
    totalCommission: 4792.10,
    lastCommissionAmount: 72.00,
    lastUpdatedSecondsAgo: 39,
    status: 'Active',
    referralCode: 'NX-ELENA-18',
    recentEvents: [
      { id: 'ev-301', amount: 72.00, source: 'Team CMS Annual', timeLabel: '39s ago' },
      { id: 'ev-302', amount: 54.00, source: 'Pro Tournament Portal Pack', timeLabel: '1h ago' },
    ],
  },
  {
    id: 'aff-04',
    name: 'Marcus Vance',
    handle: '@mvance_gg',
    channel: 'Competitive Circuit',
    conversions: 93,
    commissionRate: 15,
    totalCommission: 3840.75,
    lastCommissionAmount: 39.20,
    lastUpdatedSecondsAgo: 74,
    status: 'Active',
    referralCode: 'NX-VANCE-15',
    recentEvents: [
      { id: 'ev-401', amount: 39.20, source: 'Match Analytics Tier', timeLabel: '1m ago' },
    ],
  },
  {
    id: 'aff-05',
    name: 'Hamza Siddiqui',
    handle: '@hamza_stack',
    channel: 'eSports.web development',
    conversions: 86,
    commissionRate: 16,
    totalCommission: 3412.40,
    lastCommissionAmount: 52.40,
    lastUpdatedSecondsAgo: 112,
    status: 'Active',
    referralCode: 'NX-HAMZA-16',
    recentEvents: [
      { id: 'ev-501', amount: 52.40, source: 'Roster API Node', timeLabel: '1m ago' },
    ],
  },
  {
    id: 'aff-06',
    name: 'Kenji Takahashi',
    handle: '@kenji_ops',
    channel: 'Tokyo Esports Media',
    conversions: 71,
    commissionRate: 14,
    totalCommission: 2690.00,
    lastCommissionAmount: 31.50,
    lastUpdatedSecondsAgo: 185,
    status: 'Active',
    referralCode: 'NX-KENJI-14',
    recentEvents: [
      { id: 'ev-601', amount: 31.50, source: 'Stream Telemetry Addon', timeLabel: '3m ago' },
    ],
  },
  {
    id: 'aff-07',
    name: 'Sana Tariq',
    handle: '@sanatariq',
    channel: 'Creator Launchpad',
    conversions: 58,
    commissionRate: 14,
    totalCommission: 2148.60,
    lastCommissionAmount: 28.00,
    lastUpdatedSecondsAgo: 260,
    status: 'Pending',
    referralCode: 'NX-SANA-14',
    recentEvents: [
      { id: 'ev-701', amount: 28.00, source: 'Web Guild Starter Plan', timeLabel: '4m ago' },
    ],
  },
  {
    id: 'aff-08',
    name: 'Devon Brooks',
    handle: '@dbrooks_net',
    channel: 'Cloud Gaming Guides',
    conversions: 49,
    commissionRate: 12,
    totalCommission: 1824.30,
    lastCommissionAmount: 24.60,
    lastUpdatedSecondsAgo: 420,
    status: 'Active',
    referralCode: 'NX-DEVON-12',
    recentEvents: [
      { id: 'ev-801', amount: 24.60, source: 'Bracket Engine Pro', timeLabel: '7m ago' },
    ],
  },
  {
    id: 'aff-09',
    name: 'Nadia Farooq',
    handle: '@nadia_f',
    channel: 'eSports.web development',
    conversions: 42,
    commissionRate: 15,
    totalCommission: 1615.90,
    lastCommissionAmount: 45.00,
    lastUpdatedSecondsAgo: 580,
    status: 'Pending',
    referralCode: 'NX-NADIA-15',
    recentEvents: [
      { id: 'ev-901', amount: 45.00, source: 'Team CMS Annual', timeLabel: '9m ago' },
    ],
  },
  {
    id: 'aff-10',
    name: 'Arjun Mehta',
    handle: '@arjun_dev',
    channel: 'Apex Dev Collective',
    conversions: 29,
    commissionRate: 12,
    totalCommission: 984.45,
    lastCommissionAmount: 19.80,
    lastUpdatedSecondsAgo: 910,
    status: 'Flagged',
    referralCode: 'NX-ARJUN-12',
    recentEvents: [
      { id: 'ev-1001', amount: 19.80, source: 'Audit Hold · Unverified Clicks', timeLabel: '15m ago' },
    ],
  },
];

export const DECEMBER_PERFORMANCE_DATA: DailyPerformancePoint[] = [
  { day: 1, dateLabel: 'Dec 01', commission: 1420.40, conversions: 41, clicks: 1680, isActual: true, prevMonthCommission: 1120.00 },
  { day: 2, dateLabel: 'Dec 02', commission: 1785.20, conversions: 52, clicks: 1940, isActual: true, prevMonthCommission: 1290.50 },
  { day: 3, dateLabel: 'Dec 03', commission: 1640.80, conversions: 47, clicks: 1810, isActual: true, prevMonthCommission: 1340.00 },
  { day: 4, dateLabel: 'Dec 04', commission: 2195.60, conversions: 64, clicks: 2390, isActual: true, prevMonthCommission: 1510.20 },
  { day: 5, dateLabel: 'Dec 05', commission: 2480.91, conversions: 73, clicks: 2740, isActual: true, prevMonthCommission: 1620.00 },
  { day: 6, dateLabel: 'Dec 06', commission: 2310.00, conversions: 67, clicks: 2510, isActual: false, prevMonthCommission: 1580.40 },
  { day: 7, dateLabel: 'Dec 07', commission: 2560.00, conversions: 74, clicks: 2820, isActual: false, prevMonthCommission: 1710.00 },
  { day: 8, dateLabel: 'Dec 08', commission: 2420.00, conversions: 69, clicks: 2630, isActual: false, prevMonthCommission: 1690.00 },
  { day: 9, dateLabel: 'Dec 09', commission: 2690.00, conversions: 78, clicks: 2940, isActual: false, prevMonthCommission: 1840.25 },
  { day: 10, dateLabel: 'Dec 10', commission: 2840.00, conversions: 82, clicks: 3110, isActual: false, prevMonthCommission: 1920.00 },
  { day: 11, dateLabel: 'Dec 11', commission: 2750.00, conversions: 79, clicks: 3020, isActual: false, prevMonthCommission: 1890.00 },
  { day: 12, dateLabel: 'Dec 12', commission: 3010.00, conversions: 88, clicks: 3340, isActual: false, prevMonthCommission: 2050.60 },
  { day: 13, dateLabel: 'Dec 13', commission: 2940.00, conversions: 85, clicks: 3250, isActual: false, prevMonthCommission: 1980.00 },
  { day: 14, dateLabel: 'Dec 14', commission: 3180.00, conversions: 92, clicks: 3490, isActual: false, prevMonthCommission: 2140.00 },
  { day: 15, dateLabel: 'Dec 15', commission: 3320.00, conversions: 96, clicks: 3680, isActual: false, prevMonthCommission: 2230.00 },
];
