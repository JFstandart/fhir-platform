import { apiClient } from '@/lib/api-client';
import { Bundle } from './patient.service';

export interface MedicationRequest {
  resourceType: 'MedicationRequest';
  id: string;
  status?: string;
  intent?: string;
  medicationCodeableConcept?: {
    coding?: Array<{ system?: string; code?: string; display?: string }>;
    text?: string;
  };
  subject: {
    reference: string;
  };
  authoredOn?: string;
}

export const getMedicationRequestsByPatient = async (patientId: string): Promise<MedicationRequest[]> => {
  try {
    const { data } = await apiClient.get<any>(`/medication-requests?subject=Patient/${patientId}`);
    return data.entry ? data.entry.map((e: any) => e.resource) : (Array.isArray(data) ? data : []);
  } catch (error) {
    console.error(`Failed to fetch medications for patient ${patientId}:`, error);
    return [];
  }
};
