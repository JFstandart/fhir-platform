import { apiClient } from '@/lib/api-client';

export interface Patient {
  resourceType: 'Patient';
  id: string;
  name?: Array<{ family?: string; given?: string[] }>;
  gender?: string;
  birthDate?: string;
  telecom?: Array<{ system?: string; value?: string; use?: string }>;
  address?: Array<{ line?: string[]; city?: string; state?: string; postalCode?: string; country?: string }>;
  active?: boolean;
}

export interface Bundle<T> {
  resourceType: 'Bundle';
  type: string;
  total: number;
  entry?: Array<{ resource: T }>;
}

export const getPatients = async (): Promise<Patient[]> => {
  try {
    const { data } = await apiClient.get<Patient[]>('/patients');
    return data || [];
  } catch (error) {
    console.error('Failed to fetch patients:', error);
    return [];
  }
};

export const getPatientById = async (id: string): Promise<Patient | null> => {
  try {
    const { data } = await apiClient.get<Patient>(`/patients/${id}`);
    return data;
  } catch (error) {
    console.error(`Failed to fetch patient ${id}:`, error);
    return null;
  }
};

export const createPatient = async (patient: Partial<Patient>): Promise<Patient> => {
  const { data } = await apiClient.post<Patient>('/patients', patient);
  return data;
};

export const updatePatient = async (id: string, patient: Partial<Patient>): Promise<Patient> => {
  const { data } = await apiClient.put<Patient>(`/patients/${id}`, patient);
  return data;
};

export const deletePatient = async (id: string): Promise<void> => {
  await apiClient.delete(`/patients/${id}`);
};
