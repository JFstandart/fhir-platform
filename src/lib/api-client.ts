const API_BASE_URL = process.env.NEXT_PUBLIC_FHIR_API_URL || 'http://localhost:3000';

export const apiClient = {
  get: async <T>(url: string, options?: RequestInit): Promise<{ data: T }> => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
  },
  
  post: async <T>(url: string, body: any, options?: RequestInit): Promise<{ data: T }> => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      body: JSON.stringify(body),
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
  },

  put: async <T>(url: string, body: any, options?: RequestInit): Promise<{ data: T }> => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'PUT',
      body: JSON.stringify(body),
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
  },

  delete: async <T>(url: string, options?: RequestInit): Promise<{ data: T }> => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'DELETE',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { data };
  },
};

