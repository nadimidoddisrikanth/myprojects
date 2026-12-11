import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, AlertOctagon, BookOpen, BrainCircuit, Sparkles, ArrowRight } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { mockRunbookService } from '../../services/mockRunbookService';
import { mockMemoryService } from '../../services/mockMemoryService';
import { mockLearningService } from '../../services/mockLearningService';
import { GlobalSearchResult } from '../../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { incidents } = useIncidents();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset query on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const results: GlobalSearchResult[] = useMemo(() => {
    if (!query.trim()) {
      // Default suggested items
      return [
        {
          category: 'Incidents',
          id: 'INC-1042',
          title: 'INC-1042: Payment API Latency Spike & Worker Starvation',
          subtitle: 'Active critical incident in Production - HikariCP pool starvation',
          badgeText: 'CRITICAL',
          badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          link: '/incidents/INC-1042'
        },
        {
          category: 'Runbooks',
          id: 'RB-021',
          title: 'RB-021: Database Connection Pool Recovery & Worker Scale',
          subtitle: 'Payment API • 94% success rate • 6 steps',
          badgeText: 'RUNBOOK',
          badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
          link: '/runbooks/RB-021'
        },
        {
          category: 'Memory',
          id: 'MEM-842',
          title: 'MEM-842: Payment API Connection Pool Starvation Post-Mortem',
          subtitle: 'Reused 14 times • 96% confidence score',
          badgeText: 'MEMORY',
          badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          link: '/memory'
        },
        {
          category: 'Learning',
          id: 'LRN-501',
          title: 'LRN-501: Connection Pool Elevation Rule',
          subtitle: 'Approved learning from INC-1032',
          badgeText: 'LEARNING',
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          link: '/learning'
        }
      ];
    }

    const q = query.toLowerCase().trim();
    const matches: GlobalSearchResult[] = [];

    // Search Incidents
    incidents
      .filter(
        (inc) =>
          inc.id.toLowerCase().includes(q) ||
          inc.title.toLowerCase().includes(q) ||
          inc.service.toLowerCase().includes(q) ||
          inc.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .forEach((inc) => {
        matches.push({
          category: 'Incidents',
          id: inc.id,
          title: `${inc.id}: ${inc.title}`,
          subtitle: `${inc.service} • ${inc.status} • ${inc.environment}`,
          badgeText: inc.severity.toUpperCase(),
          badgeColor:
            inc.severity === 'critical'
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          link: `/incidents/${inc.id}`
        });
      });

    // Search Runbooks
    mockRunbookService
      .getRunbooks()
      .filter(
        (rb) =>
          rb.id.toLowerCase().includes(q) ||
          rb.title.toLowerCase().includes(q) ||
          rb.service.toLowerCase().includes(q) ||
          rb.category.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((rb) => {
        matches.push({
          category: 'Runbooks',
          id: rb.id,
          title: `${rb.id}: ${rb.title}`,
          subtitle: `${rb.service} • Success: ${rb.successRate}% • ${rb.steps.length} steps`,
          badgeText: rb.category,
          badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
          link: `/runbooks/${rb.id}`
        });
      });

    // Search Memory
    mockMemoryService
      .getMemories()
      .filter(
        (m) =>
          m.id.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.rootCause.toLowerCase().includes(q) ||
          m.resolution.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .forEach((m) => {
        matches.push({
          category: 'Memory',
          id: m.id,
          title: `${m.id}: ${m.title}`,
          subtitle: `${m.service} • Reused ${m.timesReused}x • Score: ${m.confidenceScore}%`,
          badgeText: 'MEMORY',
          badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          link: `/memory`
        });
      });

    // Search Learning
    mockLearningService
      .getLearnings()
      .filter(
        (l) =>
          l.id.toLowerCase().includes(q) ||
          l.keyLearning.toLowerCase().includes(q) ||
          l.incidentTitle.toLowerCase().includes(q) ||
          l.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .forEach((l) => {
        matches.push({
          category: 'Learning',
          id: l.id,
          title: `${l.id}: ${l.keyLearning.slice(0, 60)}...`,
          subtitle: `From ${l.sourceIncidentId} • ${l.service}`,
          badgeText: l.status.toUpperCase(),
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          link: `/learning`
        });
      });

    return matches;
  }, [query, incidents]);

  const handleSelect = (item: GlobalSearchResult) => {
    onClose();
    navigate(item.link);
  };

  const handleKeyDownList = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  const categoryIcons = {
    Incidents: AlertOctagon,
    Runbooks: BookOpen,
    Memory: BrainCircuit,
    Learning: Sparkles
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />

      {/* Search Container */}
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden z-10">
        {/* Search Input Bar */}
        <div className="flex items-center border-b border-slate-800 px-4 py-3.5">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDownList}
            autoFocus
            placeholder="Search incidents, runbooks, organizational memory, learnings..."
            className="ml-3 flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="rounded p-1 text-slate-400 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
          <span className="ml-2 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No matching results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = categoryIcons[item.category] || Search;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={`${item.category}-${item.id}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-indigo-600/20 border border-indigo-500/30' : 'hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        item.category === 'Memory'
                          ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          : item.category === 'Incidents'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : item.category === 'Runbooks'
                          ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-semibold text-white">
                          {item.title}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.2 text-[9px] font-bold border uppercase ${item.badgeColor}`}
                        >
                          {item.badgeText}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-slate-400 mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight
                    size={14}
                    className={`shrink-0 ml-2 text-slate-400 ${isSelected ? 'text-indigo-400 translate-x-0.5' : ''} transition-transform`}
                  />
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-4 py-2.5 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-slate-700 bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-slate-300">
                ↑
              </kbd>{' '}
              <kbd className="rounded border border-slate-700 bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-slate-300">
                ↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="rounded border border-slate-700 bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-slate-300">
                ↵
              </kbd>{' '}
              Select
            </span>
          </div>
          <span className="text-slate-400">RecallOps Global Search Engine</span>
        </div>
      </div>
    </div>
  );
};
