import type { AxiosError } from 'axios';

export type ApiErrorType =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'server'
  | 'unknown';

export type ClassifiedApiError = {
  type: ApiErrorType;
  message: string;
  statusCode: number | undefined;
  details: string | undefined;
};

function extractServerMessage(error: AxiosError): string | undefined {
  const data = error.response?.data as Record<string, unknown> | undefined;
  if (data?.message && typeof data.message === 'string') return data.message;
  return undefined;
}

export function classifyApiError(error: unknown): ClassifiedApiError {
  const axiosError = error as AxiosError;
  const statusCode = axiosError.response?.status;
  const serverMsg = extractServerMessage(axiosError);

  if (!axiosError.response) {
    if (axiosError.code === 'ECONNABORTED') {
      return { type: 'timeout', message: 'Request timed out. Please check your connection.', statusCode: undefined, details: axiosError.message };
    }
    return { type: 'network', message: 'Unable to connect to the server. Check your internet connection.', statusCode: undefined, details: axiosError.message };
  }

  if (statusCode === 401) {
    return { type: 'unauthorized', message: serverMsg || 'Session expired. Please log in again.', statusCode, details: axiosError.message };
  }

  if (statusCode === 403) {
    return { type: 'forbidden', message: serverMsg || 'Access denied.', statusCode, details: axiosError.message };
  }

  if (statusCode === 404) {
    return { type: 'not_found', message: serverMsg || 'Resource not found.', statusCode, details: axiosError.message };
  }

  if (statusCode === 400 || statusCode === 422) {
    return { type: 'validation', message: serverMsg || 'Invalid input.', statusCode, details: axiosError.message };
  }

  if (statusCode && statusCode >= 500) {
    return { type: 'server', message: serverMsg || 'Something went wrong on our end. Please try again later.', statusCode, details: axiosError.message };
  }

  return { type: 'unknown', message: serverMsg || axiosError.message || 'Something went wrong.', statusCode, details: axiosError.message };
}
