import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Incident,
  IncidentStatus,
  Severity,
  ServiceName,
  Environment,
  SystemServiceStatus
} from '../types';
import { mockIncidentService } from '../services/mockIncidentService';
import { mockMemoryService } from '../services/mockMemoryService';
import { mockLearningService } from '../services/mockLearningService';
import { INITIAL_SERVICES } from '../data/mockIncidents';
import { sounds } from '../utils/sound';
import { useNotifications } from './NotificationContext';

interface IncidentContextType {
  incidents: Incident[];
  services: SystemServiceStatus[];
  activeIncidents: Incident[];
  memoryStats: {
    total: number;
    validated: number;
    reusable: number;
    growthPercent: number;
  };
  refreshIncidents: () => void;
  createIncident: (data: {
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
  }) => Incident;
  updateIncidentStatus: (id: string, newStatus: IncidentStatus) => Incident | null;
  addTimelineNote: (id: string, note: string, author?: string) => void;
  attachAIAnalysis: (id: string, analysis: NonNullable<Incident['aiAnalysis']>) => void;
  resolveIncidentWithLearning: (
    incidentId: string,
    learningData: {
      keyLearning: string;
      rootCause: string;
      resolution: string;
      preventionMeasures: string;
      tags: string[];
    }
  ) => void;
  getIncidentById: (id: string) => Incident | undefined;
  resetAllData: () => void;
}

const IncidentContext = createContext<IncidentContextType | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [services, setServices] = useState<SystemServiceStatus[]>(INITIAL_SERVICES);
  const [memoryStats, setMemoryStats] = useState(mockMemoryService.getStats());
  const { addNotification } = useNotifications();

  const refreshIncidents = useCallback(() => {
    const list = mockIncidentService.getIncidents();
    setIncidents(list);
    setMemoryStats(mockMemoryService.getStats());

    // Update service health dynamically
    const hasCriticalPayment = list.some(
      (inc) => inc.service === 'Payment API' && inc.status !== 'resolved' && inc.severity === 'critical'
    );

    setServices((prev) =>
      prev.map((s) => {
        if (s.name === 'Payment API') {
          return {
            ...s,
            status: hasCriticalPayment ? 'degraded' : 'operational',
            latencyMs: hasCriticalPayment ? 1240 : 28
          };
        }
        return s;
      })
    );
  }, []);

  useEffect(() => {
    refreshIncidents();
  }, [refreshIncidents]);

  const activeIncidents = incidents.filter((inc) => inc.status !== 'resolved');

  const createIncident = (data: {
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
  }): Incident => {
    const newIncident = mockIncidentService.createIncident(data);
    refreshIncidents();

    addNotification({
      type: 'critical_incident',
      title: `Incident ${newIncident.id} logged`,
      message: `${newIncident.title} (${newIncident.severity.toUpperCase()}) in ${newIncident.environment}`,
      link: `/incidents/${newIncident.id}`,
      metadata: { incidentId: newIncident.id }
    });

    return newIncident;
  };

  const updateIncidentStatus = (id: string, newStatus: IncidentStatus): Incident | null => {
    const updated = mockIncidentService.updateStatus(id, newStatus);
    if (updated) {
      refreshIncidents();
      if (newStatus === 'resolved') {
        sounds.playSuccessCelebration();
      }
    }
    return updated;
  };

  const addTimelineNote = (id: string, note: string, author: string = 'Current Engineer') => {
    mockIncidentService.addTimelineEvent(id, {
      type: 'note',
      title: 'Engineer Note Added',
      description: note,
      actor: author
    });
    refreshIncidents();
  };

  const attachAIAnalysis = (id: string, analysis: NonNullable<Incident['aiAnalysis']>) => {
    mockIncidentService.attachAIAnalysis(id, analysis);
    refreshIncidents();

    addNotification({
      type: 'ai_match',
      title: `AI Recalled ${analysis.similarIncidents.length} Past Incidents`,
      message: `${analysis.similarIncidents[0]?.similarityScore * 100}% similarity match found in Organizational Memory.`,
      link: `/incidents/${id}`,
      metadata: { incidentId: id }
    });
  };

  const resolveIncidentWithLearning = (
    incidentId: string,
    learningData: {
      keyLearning: string;
      rootCause: string;
      resolution: string;
      preventionMeasures: string;
      tags: string[];
    }
  ) => {
    const target = mockIncidentService.getIncidentById(incidentId);
    if (!target) return;

    // 1. Mark incident as resolved
    mockIncidentService.updateStatus(incidentId, 'resolved');

    // 2. Create memory entry in organizational memory
    const newMemory = mockMemoryService.addMemory({
      sourceIncidentId: incidentId,
      title: target.title,
      service: target.service,
      severity: target.severity,
      environment: target.environment,
      rootCause: learningData.rootCause,
      resolution: learningData.resolution,
      lessonsLearned: learningData.keyLearning,
      preventionMeasures: learningData.preventionMeasures,
      tags: learningData.tags,
      author: 'Arjun Mehta (Lead SRE)'
    });

    // 3. Add to Continuous Learning queue
    mockLearningService.createLearning({
      sourceIncidentId: incidentId,
      incidentTitle: target.title,
      service: target.service,
      keyLearning: learningData.keyLearning,
      rootCauseExtracted: learningData.rootCause,
      resolutionCaptured: learningData.resolution,
      actionableFollowUps: learningData.preventionMeasures.split(';').map((s) => s.trim()),
      tags: learningData.tags,
      capturedBy: 'Arjun Mehta'
    });

    // 4. Add timeline event to incident
    mockIncidentService.addTimelineEvent(incidentId, {
      type: 'learning_saved',
      title: `Organizational Memory Stored (${newMemory.id})`,
      description: `Captured lesson learned: "${learningData.keyLearning}". Future incidents will automatically recall this resolution.`,
      actor: 'RecallOps Memory Engine',
      isAiGenerated: true
    });

    // 5. Celebration effects: sound + confetti!
    sounds.playSuccessCelebration();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#a855f7', '#3b82f6', '#10b981']
    });

    // 6. Push notification
    addNotification({
      type: 'new_learning',
      title: `Incident ${incidentId} Resolved & Memory Updated`,
      message: `Memory entry ${newMemory.id} generated. Knowledge Base now has ${mockMemoryService.getStats().total} lessons.`,
      link: '/memory'
    });

    refreshIncidents();
  };

  const getIncidentById = (id: string): Incident | undefined => {
    return incidents.find((inc) => inc.id === id);
  };

  const resetAllData = () => {
    mockIncidentService.resetDefaults();
    mockMemoryService.resetDefaults();
    mockLearningService.resetDefaults();
    localStorage.removeItem('recallops_notifications');
    refreshIncidents();
  };

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        services,
        activeIncidents,
        memoryStats,
        refreshIncidents,
        createIncident,
        updateIncidentStatus,
        addTimelineNote,
        attachAIAnalysis,
        resolveIncidentWithLearning,
        getIncidentById,
        resetAllData
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const context = useContext(IncidentContext);
  if (!context) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return context;
};
