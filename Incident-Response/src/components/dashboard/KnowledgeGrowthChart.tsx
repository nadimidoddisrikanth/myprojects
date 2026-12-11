import React, { useState } from 'react';
import { TrendingUp, BrainCircuit, Sparkles, Layers } from 'lucide-react';
import { INITIAL_ANALYTICS } from '../../data/mockAnalytics';

export const KnowledgeGrowthChart: React.FC = () => {
  const data = INITIAL_ANALYTICS.knowledgeGrowth;
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxVal = Math.max(...data.map((d) => d.memories)) * 1.15;
  const chartHeight = 160;
  const chartWidth = 520;

  // Build points for SVG path
  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * chartWidth;
      const y = chartHeight - (d.memories / maxVal) * chartHeight;
      return `${x},${y}`;
    })
    .join(' ');

  // Build area fill path
  const areaPath = `M 0,${chartHeight} L ${points} L ${chartWidth},${chartHeight} Z`;

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400 border border-purple-500/20">
            <BrainCircuit size={16} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Incident Memory Growth</h3>
            <p className="text-xs text-slate-400">Compounding organizational intelligence over time</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 self-start sm:self-auto">
          <TrendingUp size={14} />
          <span>+301% Memory Entries</span>
        </div>
      </div>

      {/* Tagline Callout */}
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-950/30 border border-indigo-500/20 px-3 py-1.5 text-xs text-indigo-300">
        <Sparkles size={13} className="text-purple-400 shrink-0" />
        <span className="font-medium">
          &ldquo;RecallOps gets smarter with every resolved incident.&rdquo;
        </span>
      </div>

      {/* SVG Interactive Chart */}
      <div className="mt-4 relative">
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-44 overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="memoryGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#c084fc" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal guide lines */}
            {[0.25, 0.5, 0.75, 1].map((pct) => (
              <line
                key={pct}
                x1="0"
                y1={chartHeight * pct}
                x2={chartWidth}
                y2={chartHeight * pct}
                stroke="#1e293b"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            ))}

            {/* Gradient area */}
            <path d={areaPath} fill="url(#memoryGradient)" />

            {/* Main line */}
            <polyline
              fill="none"
              stroke="#818cf8"
              strokeWidth="2.5"
              points={points}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data points */}
            {data.map((d, i) => {
              const x = (i / (data.length - 1)) * chartWidth;
              const y = chartHeight - (d.memories / maxVal) * chartHeight;
              const isHovered = hoveredIndex === i;

              return (
                <g key={d.month} className="cursor-pointer" onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 6 : 4}
                    className={`transition-all ${
                      isHovered ? 'fill-purple-400 stroke-white stroke-2' : 'fill-indigo-500 stroke-slate-900 stroke-2'
                    }`}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Month labels */}
        <div className="mt-2 flex justify-between text-[11px] font-mono text-slate-400">
          {data.map((d, i) => (
            <span
              key={d.month}
              className={`cursor-pointer transition-colors ${
                hoveredIndex === i ? 'text-indigo-400 font-bold' : ''
              }`}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {d.month}
            </span>
          ))}
        </div>

        {/* Hovered stats tooltip badge */}
        {hoveredIndex !== null && (
          <div className="absolute top-2 right-2 rounded-lg border border-purple-500/30 bg-slate-900/95 px-3 py-1.5 shadow-xl text-xs backdrop-blur-sm pointer-events-none">
            <span className="font-semibold text-white">{data[hoveredIndex].month} 2026: </span>
            <span className="font-mono text-purple-300 font-bold">{data[hoveredIndex].memories} Memories</span>
            <span className="text-slate-400"> ({data[hoveredIndex].knowledgeReuseRate}% reuse)</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />
          <span>Total Post-Mortem Memories: <strong className="text-white">1,284</strong></span>
        </div>
        <div>
          <span>Avg Reuse Rate: <strong className="text-emerald-400">78%</strong></span>
        </div>
      </div>
    </div>
  );
};
