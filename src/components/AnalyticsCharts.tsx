import React, { useState } from 'react';

export interface BarDatum {
  label: string;
  value: number;
  tooltip?: string;
}

interface SimpleBarChartProps {
  title: string;
  subtitle?: string;
  data: BarDatum[];
  color?: string;
  unitSuffix?: string;
}

export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({
  title,
  subtitle,
  data,
  color = '#0F4C5C',
  unitSuffix = '',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  const height = 180;
  const paddingTop = 20;
  const paddingBottom = 28;
  const chartHeight = height - paddingTop - paddingBottom;
  const viewW = Math.max(360, data.length * 52);

  return (
    <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {data.length === 0 ? (
        <div className="h-40 flex items-center justify-center text-xs text-slate-400">
          Aucune donnée disponible.
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto">
          <svg viewBox={`0 0 ${viewW} ${height}`} className="w-full h-44 overflow-visible">
            {[0, 0.5, 1].map((ratio) => {
              const y = paddingTop + chartHeight * (1 - ratio);
              const val = Math.round(maxVal * ratio);
              return (
                <g key={ratio}>
                  <line x1={32} x2={viewW - 8} y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                  <text x={28} y={y + 3} textAnchor="end" className="fill-slate-400 text-[9px] tabular-nums">
                    {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
                    {unitSuffix}
                  </text>
                </g>
              );
            })}

            {data.map((d, idx) => {
              const totalW = viewW - 44;
              const slotW = totalW / data.length;
              const barW = Math.min(30, slotW * 0.58);
              const x = 38 + idx * slotW + (slotW - barW) / 2;
              const h = (d.value / maxVal) * chartHeight;
              const y = paddingTop + chartHeight - h;
              const isHovered = hoveredIdx === idx;

              return (
                <g
                  key={d.label + idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={Math.max(2, h)}
                    rx={4}
                    fill={color}
                    opacity={isHovered ? 1 : 0.88}
                  />
                  <text
                    x={x + barW / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[9px] font-medium"
                  >
                    {d.label.slice(0, 10)}
                  </text>
                  {isHovered && (
                    <g>
                      <rect
                        x={Math.max(4, x + barW / 2 - 44)}
                        y={Math.max(2, y - 24)}
                        width={88}
                        height={18}
                        rx={4}
                        fill="#0F172A"
                      />
                      <text
                        x={Math.max(48, x + barW / 2)}
                        y={Math.max(14, y - 12)}
                        textAnchor="middle"
                        className="fill-white text-[9px] font-bold"
                      >
                        {d.tooltip ?? `${d.value}${unitSuffix}`}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};
