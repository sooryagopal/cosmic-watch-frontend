/**
 * API Client - Unified HTTP client for all backend API calls
 * Handles:
 * - Base URL configuration
 * - JWT token injection
 * - Error handling
 * - Request/response logging
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export const API_TIMEOUT = parseInt(
  process.env.NEXT_PUBLIC_API_TIMEOUT || '10000'
);

export type ApiResponse<T> = {
  data?: T;
  error?: string;
  message?: string;
  token?: string;
  asteroids?: any[];
  count?: number;
  [key: string]: any;
};

export type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: any;
  headers?: Record<string, string>;
  timeout?: number;
};

/**
 * Get JWT token from localStorage
 */
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

/**
 * Store JWT token in localStorage
 */
export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
}

/**
 * Clear JWT token from localStorage
 */
export function clearToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
}

/**
 * Main API call function with built-in JWT handling
 */
export async function apiCall<T = any>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<ApiResponse<T>> {
  const {
    method = 'GET',
    body,
    headers: customHeaders = {},
    timeout = API_TIMEOUT,
  } = options;

  // Construct headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  // Add JWT token if available
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Construct URL
  const url = `${API_BASE_URL}${endpoint}`;

  // Log request
  console.log(`[API] ${method} ${endpoint}`);

  try {
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Make request
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Parse response
    const data: ApiResponse<T> = await response.json().catch(() => ({}));

    // Handle errors
    if (!response.ok) {
      console.error(
        `[API] Error ${response.status}: ${data.error || data.message}`
      );
      throw new Error(data.error || data.message || 'API Error');
    }

    console.log(`[API] Success ${response.status}`);
    return data;
  } catch (error: any) {
    const message =
      error.name === 'AbortError'
        ? 'Request timeout'
        : error.message || 'Network error';
    console.error(`[API] Failed: ${message}`);
    throw new Error(message);
  }
}

/**
 * Specialized function for authentication
 */
export async function authCall<T = any>(
  endpoint: string,
  credentials: Record<string, any>
): Promise<ApiResponse<T>> {
  const response = await apiCall<T>(endpoint, {
    method: 'POST',
    body: credentials,
  });

  // If login/register successful, store token
  if (response.token) {
    setToken(response.token);
  }

  return response;
}

/**
 * GET request helper
 */
export async function get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
  return apiCall<T>(endpoint, { method: 'GET' });
}

/**
 * POST request helper
 */
export async function post<T = any>(
  endpoint: string,
  body: any
): Promise<ApiResponse<T>> {
  return apiCall<T>(endpoint, { method: 'POST', body });
}

/**
 * PUT request helper
 */
export async function put<T = any>(
  endpoint: string,
  body: any
): Promise<ApiResponse<T>> {
  return apiCall<T>(endpoint, { method: 'PUT', body });
}

/**
 * DELETE request helper
 */
export async function del<T = any>(endpoint: string): Promise<ApiResponse<T>> {
  return apiCall<T>(endpoint, { method: 'DELETE' });
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getToken() !== null;
}

/**
 * Logout function
 */
export function logout(): void {
  clearToken();
  // Optionally call backend logout endpoint
  // await apiCall('/api/auth/logout', { method: 'POST' });
}
