import React from 'react';
import { IncidentStatus } from '../../types';
import { Activity, Search, ShieldCheck, CheckCircle2, Eye } from 'lucide-react';

interface StatusBadgeProps {
  status: IncidentStatus;
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showPulse = true
}) => {
  const configs: Record<
    IncidentStatus,
    { label: string; bg: string; dot: string; icon: React.ComponentType<{ size: number; className?: string }> }
  > = {
    investigating: {
      label: 'Investigating',
      bg: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
      dot: 'bg-rose-500',
      icon: Search
    },
    identified: {
      label: 'Identified',
      bg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
      dot: 'bg-indigo-500',
      icon: Eye
    },
    mitigating: {
      label: 'Mitigating',
      bg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
      dot: 'bg-amber-500',
      icon: Activity
    },
    monitoring: {
      label: 'Monitoring',
      bg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
      dot: 'bg-cyan-500',
      icon: ShieldCheck
    },
    resolved: {
      label: 'Resolved',
      bg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
      dot: 'bg-emerald-500',
      icon: CheckCircle2
    }
  };

  const config = configs[status] || configs.investigating;
  const IconComponent = config.icon;

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-medium',
    lg: 'text-sm px-3 py-1.5 font-semibold'
  };

  const iconSizes = {
    sm: 11,
    md: 13,
    lg: 15
  };

  const isLive = status === 'investigating' || status === 'mitigating';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all ${config.bg} ${sizeStyles[size]}`}
    >
      <span className="relative flex h-2 w-2">
        {showPulse && isLive && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dot}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dot}`} />
      </span>
      <IconComponent size={iconSizes[size]} className="opacity-75" />
      <span>{config.label}</span>
    </span>
  );
};
