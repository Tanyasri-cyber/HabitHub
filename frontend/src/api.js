const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.detail || result.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return result;
}
