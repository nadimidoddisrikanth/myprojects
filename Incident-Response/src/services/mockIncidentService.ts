import { Incident, IncidentStatus, Severity, ServiceName, Environment } from '../types';
import { INITIAL_INCIDENTS } from '../data/mockIncidents';

const INCIDENTS_KEY = 'recallops_incidents';

export const mockIncidentService = {
  getIncidents(): Incident[] {
    try {
      const stored = localStorage.getItem(INCIDENTS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed reading incidents from localStorage', e);
    }
    localStorage.setItem(INCIDENTS_KEY, JSON.stringify(INITIAL_INCIDENTS));
    return INITIAL_INCIDENTS;
  },

  getIncidentById(id: string): Incident | undefined {
    const list = this.getIncidents();
    return list.find((inc) => inc.id === id);
  },

  saveIncidents(incidents: Incident[]): void {
    localStorage.setItem(INCIDENTS_KEY, JSON.stringify(incidents));
  },

  createIncident(data: {
    title: string;
    description: string;
    service: ServiceName;
    environment: Environment;
    severity: Severity;
    detectedAt: string;
    affectedUsers: number;
    errorMessage?: string;
    technicalLogs?: string;
    tags: string[];
    assignedTo?: string;
  }): Incident {
    const incidents = this.getIncidents();
    const nextNumber = 1043 + (incidents.length - INITIAL_INCIDENTS.length);
    const newId = `INC-${nextNumber}`;

    const newIncident: Incident = {
      id: newId,
      title: data.title,
      description: data.description,
      service: data.service,
      environment: data.environment,
      severity: data.severity,
      status: 'investigating',
      detectedAt: data.detectedAt || new Date().toISOString(),
      assignedTo: data.assignedTo || 'Arjun Mehta',
      reporter: 'Manual Engineer Report',
      affectedUsers: data.affectedUsers || 1000,
      errorMessage: data.errorMessage,
      technicalLogs: data.technicalLogs,
      tags: data.tags.length ? data.tags : [data.service, data.severity.toUpperCase()],
      timeline: [
        {
          id: 'evt-' + Date.now(),
          timestamp: new Date().toISOString(),
          type: 'alert',
          title: `Incident ${newId} logged`,
          description: `Created in ${data.environment} environment. Status set to Investigating.`,
          actor: 'Engineer'
        }
      ]
    };

    const updated = [newIncident, ...incidents];
    this.saveIncidents(updated);
    return newIncident;
  },

  updateStatus(id: string, newStatus: IncidentStatus, actor: string = 'Current Engineer'): Incident | null {
    const incidents = this.getIncidents();
    const index = incidents.findIndex((inc) => inc.id === id);
    if (index === -1) return null;

    const current = incidents[index];
    const isResolving = newStatus === 'resolved' && current.status !== 'resolved';

    const updated: Incident = {
      ...current,
      status: newStatus,
      resolvedAt: isResolving ? new Date().toISOString() : current.resolvedAt,
      timeline: [
        {
          id: 'evt-' + Date.now(),
          timestamp: new Date().toISOString(),
          type: isResolving ? 'resolution' : 'status_change',
          title: `Status changed to ${newStatus.toUpperCase()}`,
          description: isResolving ? 'Incident marked as successfully resolved.' : `Transitioned from ${current.status} to ${newStatus}.`,
          actor: actor
        },
        ...current.timeline
      ]
    };

    incidents[index] = updated;
    this.saveIncidents(incidents);
    return updated;
  },

  addTimelineEvent(id: string, event: {
    type: 'alert' | 'ai_analysis' | 'status_change' | 'action_taken' | 'runbook_exec' | 'note' | 'resolution' | 'learning_saved';
    title: string;
    description: string;
    actor: string;
    isAiGenerated?: boolean;
  }): Incident | null {
    const incidents = this.getIncidents();
    const index = incidents.findIndex((inc) => inc.id === id);
    if (index === -1) return null;

    const current = incidents[index];
    const newEvent = {
      id: 'evt-' + Date.now(),
      timestamp: new Date().toISOString(),
      ...event
    };

    const updated: Incident = {
      ...current,
      timeline: [newEvent, ...current.timeline]
    };

    incidents[index] = updated;
    this.saveIncidents(incidents);
    return updated;
  },

  attachAIAnalysis(id: string, analysis: NonNullable<Incident['aiAnalysis']>): Incident | null {
    const incidents = this.getIncidents();
    const index = incidents.findIndex((inc) => inc.id === id);
    if (index === -1) return null;

    const current = incidents[index];
    const updated: Incident = {
      ...current,
      aiAnalysis: analysis,
      timeline: [
        {
          id: 'evt-' + Date.now(),
          timestamp: new Date().toISOString(),
          type: 'ai_analysis',
          title: `AI Analysis Complete (${analysis.confidenceScore}% confidence)`,
          description: `Identified root cause: ${analysis.potentialRootCause}`,
          actor: 'RecallOps AI Agent',
          isAiGenerated: true
        },
        ...current.timeline
      ]
    };

    incidents[index] = updated;
    this.saveIncidents(incidents);
    return updated;
  },

  resetDefaults(): void {
    localStorage.removeItem(INCIDENTS_KEY);
  }
};
