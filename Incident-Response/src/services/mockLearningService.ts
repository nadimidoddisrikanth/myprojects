import { LearningRecord, ServiceName } from '../types';
import { INITIAL_LEARNINGS } from '../data/mockLearning';
import { mockMemoryService } from './mockMemoryService';

const LEARNING_STORAGE_KEY = 'recallops_learning_records';

export const mockLearningService = {
  getLearnings(): LearningRecord[] {
    try {
      const stored = localStorage.getItem(LEARNING_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed reading learning records from localStorage', e);
    }
    localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(INITIAL_LEARNINGS));
    return INITIAL_LEARNINGS;
  },

  getLearningById(id: string): LearningRecord | undefined {
    return this.getLearnings().find((l) => l.id === id);
  },

  saveLearnings(learnings: LearningRecord[]): void {
    localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(learnings));
  },

  createLearning(data: {
    sourceIncidentId: string;
    incidentTitle: string;
    service: ServiceName;
    keyLearning: string;
    rootCauseExtracted: string;
    resolutionCaptured: string;
    actionableFollowUps: string[];
    tags: string[];
    capturedBy: string;
  }): LearningRecord {
    const list = this.getLearnings();
    const nextNum = 511 + (list.length - INITIAL_LEARNINGS.length);
    const newId = `LRN-${nextNum}`;

    const newRecord: LearningRecord = {
      id: newId,
      sourceIncidentId: data.sourceIncidentId,
      incidentTitle: data.incidentTitle,
      service: data.service,
      status: 'pending_approval',
      keyLearning: data.keyLearning,
      rootCauseExtracted: data.rootCauseExtracted,
      resolutionCaptured: data.resolutionCaptured,
      actionableFollowUps: data.actionableFollowUps,
      capturedAt: new Date().toISOString(),
      capturedBy: data.capturedBy || 'Current Engineer',
      tags: data.tags
    };

    const updated = [newRecord, ...list];
    this.saveLearnings(updated);
    return newRecord;
  },

  approveLearning(id: string, reviewer: string = 'Marcus Vance'): LearningRecord | null {
    const list = this.getLearnings();
    const idx = list.findIndex((l) => l.id === id);
    if (idx === -1) return null;

    const current = list[idx];
    // Create corresponding memory entry if not already present
    let memoryId = current.memoryEntryId;
    if (!memoryId) {
      const newMemory = mockMemoryService.addMemory({
        sourceIncidentId: current.sourceIncidentId,
        title: current.incidentTitle,
        service: current.service,
        severity: 'high',
        environment: 'production',
        rootCause: current.rootCauseExtracted,
        resolution: current.resolutionCaptured,
        lessonsLearned: current.keyLearning,
        preventionMeasures: current.actionableFollowUps.join('; '),
        tags: current.tags,
        author: current.capturedBy
      });
      memoryId = newMemory.id;
    }

    const updated: LearningRecord = {
      ...current,
      status: 'approved',
      reviewedBy: reviewer,
      memoryEntryId: memoryId
    };

    list[idx] = updated;
    this.saveLearnings(list);
    return updated;
  },

  updateLearning(id: string, updates: Partial<LearningRecord>): LearningRecord | null {
    const list = this.getLearnings();
    const idx = list.findIndex((l) => l.id === id);
    if (idx === -1) return null;

    const updated = { ...list[idx], ...updates };
    list[idx] = updated;
    this.saveLearnings(list);
    return updated;
  },

  rejectLearning(id: string): LearningRecord | null {
    const list = this.getLearnings();
    const idx = list.findIndex((l) => l.id === id);
    if (idx === -1) return null;

    list[idx].status = 'rejected';
    this.saveLearnings(list);
    return list[idx];
  },

  resetDefaults(): void {
    localStorage.removeItem(LEARNING_STORAGE_KEY);
  }
};
