import React from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  BookOpen,
  UserCheck,
  CheckCircle2,
  Sparkles,
  Clock
} from 'lucide-react';

export const ActivityTimeline: React.FC = () => {
  const activities = [
    {
      time: '09:42',
      title: 'Incident INC-1042 created',
      desc: 'Payment API Latency Spike triggered via Datadog anomaly monitor.',
      icon: AlertTriangle,
      color: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
    },
    {
      time: '09:45',
      title: 'AI found 3 similar incidents',
      desc: '94% semantic match with INC-0871 in Organizational Memory.',
      icon: BrainCircuit,
      color: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      isAi: true
    },
    {
      time: '09:47',
      title: 'Runbook RB-021 recommended',
      desc: 'Suggested Database Connection Pool Recovery procedure.',
      icon: BookOpen,
      color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      isAi: true
    },
    {
      time: '09:51',
      title: 'Engineer acknowledged recommendation',
      desc: 'Lead SRE Arjun Mehta accepted the AI-assisted resolution plan.',
      icon: UserCheck,
      color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
    },
    {
      time: '10:02',
      title: 'Incident resolved',
      desc: 'Connection pool elevated to 100; p99 latency returned to 110ms.',
      icon: CheckCircle2,
      color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
    },
    {
      time: '10:04',
      title: 'New learning stored in memory',
      desc: 'Captured Hikari pool headroom rule into organizational memory.',
      icon: Sparkles,
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      isMemory: true
    }
  ];

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
        </div>
        <span className="text-[11px] text-slate-400">Live Stream</span>
      </div>

      <div className="mt-4 space-y-4">
        {activities.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="relative flex items-start gap-3">
              {idx < activities.length - 1 && (
                <div className="absolute left-3.5 top-7 bottom-0 w-px bg-slate-800" />
              )}
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border z-10 ${item.color}`}
              >
                <Icon size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">{item.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">{item.time}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
