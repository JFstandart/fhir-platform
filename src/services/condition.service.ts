import { apiClient } from '@/lib/api-client';
import { Bundle } from './patient.service';

export interface Condition {
  resourceType: 'Condition';
  id: string;
  clinicalStatus?: {
    coding?: Array<{ system?: string; code?: string; display?: string }>;
  };
  code?: {
    coding?: Array<{ system?: string; code?: string; display?: string }>;
    text?: string;
  };
  subject: {
    reference: string;
  };
  onsetDateTime?: string;
}

export const getConditionsByPatient = async (patientId: string): Promise<Condition[]> => {
  try {
    // Note: Depends on how the backend handles filtering by patient
    const { data } = await apiClient.get<any>(`/conditions?subject=Patient/${patientId}`);
    return data.entry ? data.entry.map((e: any) => e.resource) : (Array.isArray(data) ? data : []);
  } catch (error) {
    console.error(`Failed to fetch conditions for patient ${patientId}:`, error);
    return [];
  }
};
