import { Runbook } from '../types';
import { INITIAL_RUNBOOKS } from '../data/mockRunbooks';

const RUNBOOKS_STORAGE_KEY = 'recallops_runbooks';

export const mockRunbookService = {
  getRunbooks(): Runbook[] {
    try {
      const stored = localStorage.getItem(RUNBOOKS_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed reading runbooks from localStorage', e);
    }
    localStorage.setItem(RUNBOOKS_STORAGE_KEY, JSON.stringify(INITIAL_RUNBOOKS));
    return INITIAL_RUNBOOKS;
  },

  getRunbookById(id: string): Runbook | undefined {
    return this.getRunbooks().find((rb) => rb.id === id);
  },

  executeStepSimulated(runbookId: string, _stepNumber: number): Promise<{ success: boolean; output: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          output: `Command executed on target pod replica.\nExit code: 0 OK.\nMetrics verified: connection latency stabilized.`
        });
      }, 700);
    });
  },

  incrementExecution(id: string): void {
    const list = this.getRunbooks();
    const idx = list.findIndex((r) => r.id === id);
    if (idx !== -1) {
      list[idx].executionCount += 1;
      list[idx].lastUsed = 'Just now';
      localStorage.setItem(RUNBOOKS_STORAGE_KEY, JSON.stringify(list));
    }
  }
};
