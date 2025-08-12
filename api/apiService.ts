import { Bus, RouteInfo, ServiceRecord, Campus, StudentApplication } from '../types';

/**
 * Defines the contract for the API service.
 * Any backend implementation (mock or real) must adhere to this interface.
 */
export interface ApiService {
  // Bus CRUD
  getBuses: () => Promise<Bus[]>;
  getBusById: (id: string) => Promise<Bus | undefined>;
  addBus: (bus: Omit<Bus, 'id' | 'serviceHistory'>) => Promise<Bus>;
  updateBus: (bus: Bus) => Promise<Bus>;
  deleteBus: (busId: string) => Promise<void>;

  // Route CRUD
  getRoutes: () => Promise<RouteInfo[]>;
  getRouteById: (id: string) => Promise<RouteInfo | undefined>;
  addRoute: (route: RouteInfo) => Promise<RouteInfo>;
  updateRoute: (route: RouteInfo) => Promise<RouteInfo>;
  deleteRoute: (routeId: string) => Promise<void>;

  // Campus CRUD
  getCampuses: () => Promise<Campus[]>;
  addCampus: (campus: Omit<Campus, 'id'>) => Promise<Campus>;
  updateCampus: (campus: Campus) => Promise<Campus>;
  deleteCampus: (campusId: string) => Promise<void>;

  // Service Record CRUD
  addServiceRecord: (busId: string, record: Omit<ServiceRecord, 'id'>) => Promise<ServiceRecord>;
  updateServiceRecord: (busId: string, record: ServiceRecord) => Promise<ServiceRecord>;
  deleteServiceRecord: (busId: string, recordId: string) => Promise<void>;

  // Student Application Management
  submitApplication: (application: Omit<StudentApplication, 'id' | 'applicationDate' | 'status'>) => Promise<StudentApplication>;
  getApplications: () => Promise<StudentApplication[]>;
  updateApplicationStatus: (applicationId: string, status: 'approved' | 'rejected') => Promise<StudentApplication>;
}