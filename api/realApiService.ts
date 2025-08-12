import { ApiService } from './apiService';
import { Bus, RouteInfo, ServiceRecord, Campus, StudentApplication } from '../types';

// Using a relative path is generally better for deployment flexibility.
const API_BASE_URL = '/api';

/**
 * A helper for making API requests.
 * @param endpoint The API endpoint to call (e.g., '/buses').
 * @param options The options for the fetch request (method, body, etc.).
 * @returns The JSON response from the API.
 * @throws An error if the request fails.
 */
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const config: RequestInit = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: `HTTP Error: ${response.status} ${response.statusText}` }));
    throw new Error(errorData.message || 'An unknown API error occurred');
  }

  // Handle '204 No Content' responses which have no body to parse
  if (response.status === 204) {
    return undefined as T;
  }
  
  return response.json();
}

/**
 * This is a client for the real backend API.
 * It implements the ApiService interface by making fetch calls to a backend.
 */
export class RealApiService implements ApiService {
  // --- Bus CRUD ---
  getBuses = () => request<Bus[]>('/buses');

  getBusById = (id: string) => request<Bus>(`/buses/${id}`);
  
  addBus = (bus: Omit<Bus, 'id' | 'serviceHistory'>) => request<Bus>('/buses', {
    method: 'POST',
    body: JSON.stringify(bus),
  });

  updateBus = (bus: Bus) => request<Bus>(`/buses/${bus.id}`, {
    method: 'PUT',
    body: JSON.stringify(bus),
  });

  deleteBus = (busId: string) => request<void>(`/buses/${busId}`, {
    method: 'DELETE',
  });

  // --- Route CRUD ---
  getRoutes = () => request<RouteInfo[]>('/routes');
  
  getRouteById = (id: string) => request<RouteInfo>(`/routes/${id}`);

  addRoute = (route: RouteInfo) => request<RouteInfo>('/routes', {
    method: 'POST',
    body: JSON.stringify(route),
  });

  updateRoute = (route: RouteInfo) => request<RouteInfo>(`/routes/${route.id}`, {
    method: 'PUT',
    body: JSON.stringify(route),
  });

  deleteRoute = (routeId: string) => request<void>(`/routes/${routeId}`, {
    method: 'DELETE',
  });

  // --- Campus CRUD ---
  getCampuses = () => request<Campus[]>('/campuses');

  addCampus = (campus: Omit<Campus, 'id'>) => request<Campus>('/campuses', {
    method: 'POST',
    body: JSON.stringify(campus),
  });

  updateCampus = (campus: Campus) => request<Campus>(`/campuses/${campus.id}`, {
    method: 'PUT',
    body: JSON.stringify(campus),
  });

  deleteCampus = (campusId: string) => request<void>(`/campuses/${campusId}`, {
    method: 'DELETE',
  });

  // --- Service Record CRUD ---
  addServiceRecord = (busId: string, record: Omit<ServiceRecord, 'id'>) => request<ServiceRecord>(`/buses/${busId}/servicerecords`, {
    method: 'POST',
    body: JSON.stringify(record),
  });

  updateServiceRecord = (busId: string, record: ServiceRecord) => request<ServiceRecord>(`/buses/${busId}/servicerecords/${record.id}`, {
    method: 'PUT',
    body: JSON.stringify(record),
  });

  deleteServiceRecord = (busId: string, recordId: string) => request<void>(`/buses/${busId}/servicerecords/${recordId}`, {
    method: 'DELETE',
  });
  
  // --- Student Application Management ---
  submitApplication = (application: Omit<StudentApplication, 'id' | 'applicationDate' | 'status'>) => request<StudentApplication>('/applications', {
    method: 'POST',
    body: JSON.stringify(application),
  });

  getApplications = () => request<StudentApplication[]>('/applications');
  
  updateApplicationStatus = (applicationId: string, status: "approved" | "rejected") => request<StudentApplication>(`/applications/${applicationId}`, {
    method: 'PATCH', // Using PATCH for partial updates is a common practice
    body: JSON.stringify({ status }),
  });
}
