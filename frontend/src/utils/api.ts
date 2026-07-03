const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
console.log('API_URL is:', API_URL);


export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  } as any;

  // Auto-attach JWT authorization token if stored in local storage
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('hp_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const text = await response.text();

  if (!response.ok) {
    let message = 'API Request failed';
    try {
      const errorObj = JSON.parse(text);
      message = errorObj.message || message;
    } catch (_) {}
    throw new Error(message);
  }

  return text ? JSON.parse(text) : null;
}
