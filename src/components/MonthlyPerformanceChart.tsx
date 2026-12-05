import React, { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { DailyPerformancePoint } from '../data/affiliatesData';

interface MonthlyPerformanceChartProps {
  data: DailyPerformancePoint[];
  liveDeltaCommission: number;
  liveDeltaConversions: number;
}

type MetricKey = 'commission' | 'conversions' | 'clicks';

export const MonthlyPerformanceChart: React.FC<MonthlyPerformanceChartProps> = ({
  data,
  liveDeltaCommission,
  liveDeltaConversions,
}) => {
  const [metric, setMetric] = useState<MetricKey>('commission');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(4); // Default focus on Today (Dec 05)

  const chartData = useMemo(() => {
    return data.map((point) => {
      if (point.day === 5) {
        return {
          ...point,
          commission: Number((point.commission + liveDeltaCommission).toFixed(2)),
          conversions: point.conversions + liveDeltaConversions,
          clicks: point.clicks + liveDeltaConversions * 14,
        };
      }
      return point;
    });
  }, [data, liveDeltaCommission, liveDeltaConversions]);

  const actualPoints = chartData.filter((d) => d.isActual);
  const mtdCommission = actualPoints.reduce((acc, d) => acc + d.commission, 0);
  const mtdConversions = actualPoints.reduce((acc, d) => acc + d.conversions, 0);
  const mtdClicks = actualPoints.reduce((acc, d) => acc + d.clicks, 0);

  const width = 760;
  const height = 250;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 34;
  const innerWidth = width - padLeft - padRight;
  const innerHeight = height - padTop - padBottom;

  const values = chartData.map((d) => {
    if (metric === 'commission') return d.commission;
    if (metric === 'conversions') return d.conversions;
    return d.clicks;
  });

  const maxValue = Math.max(...values, 1) * 1.14;
  const minValue = 0;

  const getX = (index: number) =>
    padLeft + (index / Math.max(chartData.length - 1, 1)) * innerWidth;
  const getY = (val: number) =>
    padTop + innerHeight - ((val - minValue) / (maxValue - minValue)) * innerHeight;

  const actualCoords = chartData
    .map((d, idx) => ({ d, idx, val: values[idx] }))
    .filter((item) => item.d.isActual);

  const projectedCoords = chartData
    .map((d, idx) => ({ d, idx, val: values[idx] }))
    .filter((item) => !item.d.isActual || item.d.day === 5);

  const buildPath = (pts: { idx: number; val: number }[]) =>
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(p.idx).toFixed(1)} ${getY(p.val).toFixed(1)}`)
      .join(' ');

  const actualLinePath = buildPath(actualCoords);
  const projectedLinePath = buildPath(projectedCoords);

  const areaPath =
    actualCoords.length > 0
      ? `${actualLinePath} L ${getX(actualCoords[actualCoords.length - 1].idx).toFixed(1)} ${(
          padTop + innerHeight
        ).toFixed(1)} L ${getX(actualCoords[0].idx).toFixed(1)} ${(padTop + innerHeight).toFixed(1)} Z`
      : '';

  const prevMonthPath =
    metric === 'commission'
      ? chartData
          .map(
            (d, i) =>
              `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.prevMonthCommission).toFixed(1)}`
          )
          .join(' ')
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const val = maxValue * ratio;
    return {
      val,
      y: getY(val),
    };
  });

  const formatMetricValue = (val: number) => {
    if (metric === 'commission') {
      return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return val.toLocaleString('en-US');
  };

  const activePoint = hoveredIndex !== null ? chartData[hoveredIndex] : chartData[4];
  const activeValue = hoveredIndex !== null ? values[hoveredIndex] : values[4];

  return (
    <section className="bg-[#121316] border border-[#252830] rounded-xl p-6 flex flex-col justify-between h-full">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#20232B]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
              Current Month Performance
            </h2>
            <span className="text-xs text-[#00D4FF] font-mono">December 2026</span>
          </div>
          <p className="text-xs text-[#8D939E] mt-1">
            Daily affiliate activity · Solid neon curve shows Dec 01 – Dec 05 actuals, dashed shows trajectory
          </p>
        </div>

        {/* Segmented Metric Filter */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#090A0C] border border-[#252830] rounded-lg self-start sm:self-auto shrink-0"
          role="tablist"
          aria-label="Chart metric"
        >
          {(
            [
              { id: 'commission', label: 'Commissions ($)' },
              { id: 'conversions', label: 'Conversions' },
              { id: 'clicks', label: 'Clicks' },
            ] as { id: MetricKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={metric === tab.id}
              onClick={() => setMetric(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metric === tab.id
                  ? 'bg-[#171B22] text-[#00D4FF] border border-[#00D4FF]/40'
                  : 'text-[#8D939E] hover:text-[#F8FAFC] border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-4 py-4 border-b border-[#20232B]">
        <div>
          <span className="text-xs text-[#8D939E] block">Month-to-Date Total</span>
          <span className="text-lg font-mono font-semibold text-[#F8FAFC] tabular-nums mt-0.5 block">
            {metric === 'commission'
              ? `$${mtdCommission.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : metric === 'conversions'
              ? mtdConversions.toLocaleString('en-US')
              : mtdClicks.toLocaleString('en-US')}
          </span>
        </div>
        <div>
          <span className="text-xs text-[#8D939E] block">Selected Day ({activePoint.dateLabel})</span>
          <span className="text-lg font-mono font-semibold text-[#00D4FF] tabular-nums mt-0.5 block">
            {formatMetricValue(activeValue)}
          </span>
        </div>
        <div>
          <span className="text-xs text-[#8D939E] block">Growth vs Prior Month</span>
          <span className="text-lg font-mono font-semibold text-[#00D4FF] tabular-nums mt-0.5 inline-flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />
            +28.4%
          </span>
        </div>
      </div>

      {/* Interactive SVG Chart */}
      <div className="relative pt-5 flex-1 min-h-[250px] flex flex-col justify-end">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label="December 2026 Affiliate Performance Chart"
        >
          <defs>
            <linearGradient id="nexoraNeonFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.26" />
              <stop offset="70%" stopColor="#00D4FF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#00D4FF" stopOpacity="0" />
            </linearGradient>
            <filter id="neonGlow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#1F222A"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[#6B7280] text-[10px] font-mono tabular-nums"
              >
                {metric === 'commission'
                  ? `$${Math.round(tick.val).toLocaleString()}`
                  : Math.round(tick.val).toLocaleString()}
              </text>
            </g>
          ))}

          {/* X-Axis Day Labels */}
          {chartData.map((d, idx) => {
            if (idx % 2 !== 0 && idx !== chartData.length - 1) return null;
            return (
              <text
                key={d.day}
                x={getX(idx)}
                y={height - 8}
                textAnchor="middle"
                className={`text-[10px] font-mono tabular-nums ${
                  d.day === 5 ? 'fill-[#00D4FF] font-semibold' : 'fill-[#6B7280]'
                }`}
              >
                {d.dateLabel}
              </text>
            );
          })}

          {/* Previous Month Comparison Line */}
          {prevMonthPath && (
            <path
              d={prevMonthPath}
              fill="none"
              stroke="#3A3F4B"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />
          )}

          {/* Area Fill Under Actuals */}
          {areaPath && <path d={areaPath} fill="url(#nexoraNeonFill)" />}

          {/* Projected Remainder Line */}
          {projectedLinePath && (
            <path
              d={projectedLinePath}
              fill="none"
              stroke="#00D4FF"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
          )}

          {/* Actual Neon Blue Line */}
          {actualLinePath && (
            <path
              d={actualLinePath}
              fill="none"
              stroke="#00D4FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#neonGlow)"
            />
          )}

          {/* Hover Vertical Guide */}
          {hoveredIndex !== null && (
            <line
              x1={getX(hoveredIndex)}
              y1={padTop}
              x2={getX(hoveredIndex)}
              y2={padTop + innerHeight}
              stroke="#00D4FF"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Data Points & Interactive Hit Targets */}
          {chartData.map((d, idx) => {
            const cx = getX(idx);
            const cy = getY(values[idx]);
            const isActive = hoveredIndex === idx;
            return (
              <g key={d.day}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5.5 : d.isActual ? 3.5 : 2.5}
                  fill={d.isActual ? '#00D4FF' : '#121316'}
                  stroke="#00D4FF"
                  strokeWidth={d.isActual ? 2 : 1.5}
                  strokeOpacity={d.isActual ? 1 : 0.6}
                />
                <rect
                  x={cx - innerWidth / chartData.length / 2}
                  y={padTop}
                  width={innerWidth / chartData.length}
                  height={innerHeight + 16}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onFocus={() => setHoveredIndex(idx)}
                />
              </g>
            );
          })}
        </svg>

        {/* Chart Legend */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs text-[#8D939E]">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-0.5 bg-[#00D4FF] inline-block" />
              <span>Actual (Dec 01 – Dec 05)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-0.5 border-t border-dashed border-[#00D4FF]/70 inline-block" />
              <span>Trajectory</span>
            </span>
            {metric === 'commission' && (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-0.5 border-t border-dashed border-[#4B5563] inline-block" />
                <span>Prior Month</span>
              </span>
            )}
          </div>
          <span className="font-mono text-[#D1D5DB]">
            {activePoint.dateLabel} · {activePoint.isActual ? 'Verified Actual' : 'Projected Target'}
          </span>
        </div>
      </div>
    </section>
  );
};
