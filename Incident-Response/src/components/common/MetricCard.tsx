import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  comparisonText?: string;
  icon: React.ComponentType<{ size: number; className?: string }>;
  accentColor?: 'indigo' | 'purple' | 'rose' | 'emerald' | 'amber' | 'cyan';
  sparklineData?: number[];
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  trend = 'neutral',
  comparisonText,
  icon: Icon,
  accentColor = 'indigo'
}) => {
  const accentConfigs = {
    indigo: {
      border: 'hover:border-indigo-500/40',
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      glow: 'hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.2)]'
    },
    purple: {
      border: 'hover:border-purple-500/40',
      iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      glow: 'hover:shadow-[0_0_20px_-5px_rgba(168,85,247,0.2)]'
    },
    rose: {
      border: 'hover:border-rose-500/40',
      iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      glow: 'hover:shadow-[0_0_20px_-5px_rgba(244,63,94,0.2)]'
    },
    emerald: {
      border: 'hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      glow: 'hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.2)]'
    },
    amber: {
      border: 'hover:border-amber-500/40',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      glow: 'hover:shadow-[0_0_20px_-5px_rgba(245,158,11,0.2)]'
    },
    cyan: {
      border: 'hover:border-cyan-500/40',
      iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      glow: 'hover:shadow-[0_0_20px_-5px_rgba(6,182,212,0.2)]'
    }
  };

  const style = accentConfigs[accentColor];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md transition-all duration-200 ${style.border} ${style.glow}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</h3>
        </div>
        <div className={`rounded-lg border p-2.5 ${style.iconBg}`}>
          <Icon size={20} />
        </div>
      </div>

      {(change || comparisonText) && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {change && (
            <span
              className={`inline-flex items-center gap-0.5 font-medium ${
                trend === 'up'
                  ? 'text-emerald-400'
                  : trend === 'down'
                  ? 'text-rose-400'
                  : 'text-slate-400'
              }`}
            >
              {trend === 'up' && <TrendingUp size={13} />}
              {trend === 'down' && <TrendingDown size={13} />}
              {trend === 'neutral' && <Minus size={13} />}
              {change}
            </span>
          )}
          {comparisonText && <span className="text-slate-400">{comparisonText}</span>}
        </div>
      )}
    </div>
  );
};
