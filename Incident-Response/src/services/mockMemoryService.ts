import { MemoryEntry, Severity, ServiceName, Environment } from '../types';
import { INITIAL_MEMORY_ENTRIES } from '../data/mockMemory';

const MEMORY_STORAGE_KEY = 'recallops_memory_entries';

export const mockMemoryService = {
  getMemories(): MemoryEntry[] {
    try {
      const stored = localStorage.getItem(MEMORY_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed reading memory from localStorage', e);
    }
    localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(INITIAL_MEMORY_ENTRIES));
    return INITIAL_MEMORY_ENTRIES;
  },

  getMemoryById(id: string): MemoryEntry | undefined {
    return this.getMemories().find((m) => m.id === id);
  },

  saveMemories(memories: MemoryEntry[]): void {
    localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memories));
  },

  addMemory(data: {
    sourceIncidentId: string;
    title: string;
    service: ServiceName;
    severity: Severity;
    environment: Environment;
    rootCause: string;
    resolution: string;
    lessonsLearned: string;
    preventionMeasures: string;
    tags: string[];
    author: string;
  }): MemoryEntry {
    const memories = this.getMemories();
    const nextNum = 843 + (memories.length - INITIAL_MEMORY_ENTRIES.length);
    const newId = `MEM-${nextNum}`;

    const newMemory: MemoryEntry = {
      id: newId,
      sourceIncidentId: data.sourceIncidentId,
      title: data.title,
      service: data.service,
      severity: data.severity,
      environment: data.environment,
      rootCause: data.rootCause,
      resolution: data.resolution,
      lessonsLearned: data.lessonsLearned,
      preventionMeasures: data.preventionMeasures,
      tags: data.tags.length ? data.tags : [data.service, 'Incident Memory'],
      similarityKeywords: [
        ...data.title.toLowerCase().split(' '),
        ...data.rootCause.toLowerCase().split(' ').slice(0, 5)
      ],
      timesReused: 1,
      successRate: 100,
      confidenceScore: 95,
      createdAt: new Date().toISOString(),
      lastRecalledAt: new Date().toISOString(),
      author: data.author || 'Current SRE',
      isValidated: true
    };

    const updated = [newMemory, ...memories];
    this.saveMemories(updated);
    return newMemory;
  },

  searchMemories(query: string, serviceFilter?: string, severityFilter?: string): MemoryEntry[] {
    let list = this.getMemories();

    if (serviceFilter && serviceFilter !== 'all') {
      list = list.filter((m) => m.service === serviceFilter);
    }

    if (severityFilter && severityFilter !== 'all') {
      list = list.filter((m) => m.severity === severityFilter);
    }

    if (!query.trim()) return list;

    const q = query.toLowerCase().trim();
    return list.filter((m) =>
      m.title.toLowerCase().includes(q) ||
      m.rootCause.toLowerCase().includes(q) ||
      m.resolution.toLowerCase().includes(q) ||
      m.lessonsLearned.toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q)) ||
      m.id.toLowerCase().includes(q) ||
      m.sourceIncidentId.toLowerCase().includes(q)
    );
  },

  getStats() {
    const list = this.getMemories();
    const validated = list.filter((m) => m.isValidated).length;
    const reusable = list.filter((m) => m.timesReused > 0).length;
    const baseCount = 1284;
    const addedCount = list.length - INITIAL_MEMORY_ENTRIES.length;
    const totalCount = baseCount + addedCount;

    return {
      total: totalCount,
      validated: 1102 + addedCount,
      reusable: 846 + addedCount,
      growthPercent: 18 + Math.floor(addedCount * 1.5)
    };
  },

  incrementReuse(id: string): void {
    const memories = this.getMemories();
    const idx = memories.findIndex((m) => m.id === id);
    if (idx !== -1) {
      memories[idx].timesReused += 1;
      memories[idx].lastRecalledAt = new Date().toISOString();
      this.saveMemories(memories);
    }
  },

  resetDefaults(): void {
    localStorage.removeItem(MEMORY_STORAGE_KEY);
  }
};
