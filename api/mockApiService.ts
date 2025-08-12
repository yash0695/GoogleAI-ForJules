import { ApiService } from './apiService';
import { Bus, RouteInfo, ServiceRecord, Driver, RouteStop, Campus, StudentApplication } from '../types';

// Initial data is now encapsulated within the mock service
const initialBuses: Bus[] = [
  { 
    id: 'bus-001', 
    busNumber: 'B101', 
    make: 'Tata',
    model: 'Starbus',
    year: 2022,
    licensePlate: 'MH 12 AB 3456',
    capacity: 50, 
    driver: { name: 'John Doe', mobileNumber: '9876543210' }, 
    status: 'Active', 
    serviceHistory: [
      { id: 'sr-1', date: '15/05/2023', serviceType: 'Oil Change', details: 'Standard 5W-30 synthetic oil change and filter replacement.', cost: 6000 },
      { id: 'sr-2', date: '20/08/2023', serviceType: 'Tire Rotation', details: 'Rotated all four tires for even wear.', cost: 3500 },
    ]
  },
  { 
    id: 'bus-002', 
    busNumber: 'B102', 
    make: 'Ashok Leyland',
    model: 'Lynx Smart',
    year: 2021,
    licensePlate: 'KA 01 CD 7890',
    capacity: 45, 
    driver: { name: 'Jane Smith', mobileNumber: '9876543211' }, 
    status: 'Active', 
    serviceHistory: [] 
  },
   { 
    id: 'bus-003', 
    busNumber: 'B201', 
    make: 'Eicher',
    model: 'Skyline Pro',
    year: 2020,
    licensePlate: 'TN 22 EF 1234',
    capacity: 60, 
    driver: { name: 'Peter Jones', mobileNumber: '9876543212' }, 
    status: 'Active', 
    serviceHistory: [
      { id: 'sr-3', date: '10/09/2023', serviceType: 'Engine Check', details: 'Diagnosed and fixed issue with the alternator.', cost: 38000 },
    ]
  },
    { 
    id: 'bus-004', 
    busNumber: 'B301', 
    make: 'Tata',
    model: 'Starbus',
    year: 2023,
    licensePlate: 'MH 14 GZ 9999',
    capacity: 55, 
    driver: { name: 'Sita Ram', mobileNumber: '9876543213' }, 
    status: 'Active', 
    serviceHistory: [] 
  },
];

const initialCampuses: Campus[] = [
  { id: 'campus-main', name: 'Main Campus', address: '123 University Ave, Knowledge City' },
  { id: 'campus-tech', name: 'Tech Park Campus', address: '456 Innovation Dr, Silicon Valley' },
];

const initialRoutes: RouteInfo[] = [
  { 
    id: 'R-01', 
    name: 'Campus Loop',
    campusId: 'campus-main', 
    shift: 'Morning',
    stops: [
      { name: 'Library', time: '08:00', notes: 'Main pickup point. Tends to be crowded.' },
      { name: 'Student Center', time: '08:10' },
      { name: 'Gymnasium', time: '08:20', notes: 'Final drop-off for morning classes.' },
    ], 
    assignedBusId: 'bus-001' 
  },
  { 
    id: 'R-02', 
    name: 'Downtown Express',
    campusId: 'campus-main',
    shift: 'Afternoon',
    stops: [
      { name: 'Main Gate', time: '13:00' },
      { name: 'City Hall', time: '13:20', notes: 'Connects with city transport line 5.' },
      { name: 'Central Market', time: '13:35' },
    ], 
    assignedBusId: 'bus-002' 
  },
  { 
    id: 'R-03', 
    name: 'Tech Park Connector',
    campusId: 'campus-tech',
    shift: 'Morning',
    stops: [
      { name: 'Tech Hub 1', time: '08:30' },
      { name: 'Innovation Center', time: '08:45' },
      { name: 'Research Lab', time: '09:00' },
    ], 
    assignedBusId: 'bus-004' 
  },
  { 
    id: 'R-04', 
    name: 'Evening Library Run',
    campusId: 'campus-main',
    shift: 'Evening',
    stops: [
      { name: 'Gymnasium', time: '18:00' },
      { name: 'Library', time: '18:15' },
      { name: 'Main Gate', time: '18:30' },
    ], 
    assignedBusId: 'bus-001' 
  },
];


export class MockApiService implements ApiService {
  private buses: Bus[] = JSON.parse(JSON.stringify(initialBuses));
  private routes: RouteInfo[] = JSON.parse(JSON.stringify(initialRoutes));
  private campuses: Campus[] = JSON.parse(JSON.stringify(initialCampuses));
  private studentApplications: StudentApplication[] = [];
  private latency = 500; // ms

  constructor() {
    // Pre-populate some applications for demo purposes
    this.studentApplications = [
        { id: 'app-3', studentId: 'student-01', studentUin: '22CS999', studentName: 'Alex Student', contactNumber: '9112233445', routeId: 'R-04', routeName: 'Evening Library Run', campusId: 'campus-main', pickupStop: 'Library', dropoffStop: 'Main Gate', applicationDate: new Date(Date.now() - 3600000).toISOString(), status: 'pending' },
        { id: 'app-1', studentId: 'student-02', studentUin: '20ENG456', studentName: 'Priya Singh', contactNumber: '9988776655', routeId: 'R-01', routeName: 'Campus Loop', campusId: 'campus-main', pickupStop: 'Library', dropoffStop: 'Gymnasium', applicationDate: new Date(Date.now() - 86400000).toISOString(), status: 'approved' },
        { id: 'app-2', studentId: 'student-03', studentUin: '21CS123', studentName: 'Raj Patel', contactNumber: '9123456789', routeId: 'R-02', routeName: 'Downtown Express', campusId: 'campus-main', pickupStop: 'Main Gate', dropoffStop: 'Central Market', applicationDate: new Date(Date.now() - 172800000).toISOString(), status: 'rejected' },
    ];
  }

  private async simulateLatency<T>(data: T): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(data), this.latency));
  }

  // Bus CRUD
  async getBuses(): Promise<Bus[]> {
    return this.simulateLatency(JSON.parse(JSON.stringify(this.buses)));
  }
  
  async getBusById(id: string): Promise<Bus | undefined> {
    const bus = this.buses.find(b => b.id === id);
    return this.simulateLatency(bus ? JSON.parse(JSON.stringify(bus)) : undefined);
  }
  
  async addBus(busData: Omit<Bus, 'id' | 'serviceHistory'>): Promise<Bus> {
    const newBus: Bus = { ...busData, id: `bus-${Date.now()}`, serviceHistory: [] };
    this.buses = [newBus, ...this.buses];
    return this.simulateLatency(JSON.parse(JSON.stringify(newBus)));
  }

  async updateBus(updatedBus: Bus): Promise<Bus> {
    this.buses = this.buses.map(bus => bus.id === updatedBus.id ? updatedBus : bus);
    return this.simulateLatency(JSON.parse(JSON.stringify(updatedBus)));
  }

  async deleteBus(busId: string): Promise<void> {
    if (this.routes.some(route => route.assignedBusId === busId)) {
      return Promise.reject(new Error("This bus is currently assigned to one or more routes and cannot be deleted."));
    }
    this.buses = this.buses.filter(bus => bus.id !== busId);
    return this.simulateLatency(undefined);
  }

  // Route CRUD
  async getRoutes(): Promise<RouteInfo[]> {
    return this.simulateLatency(JSON.parse(JSON.stringify(this.routes)));
  }

  async getRouteById(id: string): Promise<RouteInfo | undefined> {
    const route = this.routes.find(r => r.id === id);
    return this.simulateLatency(route ? JSON.parse(JSON.stringify(route)) : undefined);
  }

  async addRoute(routeData: RouteInfo): Promise<RouteInfo> {
    this.routes = [routeData, ...this.routes];
    return this.simulateLatency(JSON.parse(JSON.stringify(routeData)));
  }
  
  async updateRoute(updatedRoute: RouteInfo): Promise<RouteInfo> {
    this.routes = this.routes.map(route => route.id === updatedRoute.id ? updatedRoute : route);
    return this.simulateLatency(JSON.parse(JSON.stringify(updatedRoute)));
  }
  
  async deleteRoute(routeId: string): Promise<void> {
    this.routes = this.routes.filter(route => route.id !== routeId);
    return this.simulateLatency(undefined);
  }

  // Campus CRUD
  async getCampuses(): Promise<Campus[]> {
      return this.simulateLatency(JSON.parse(JSON.stringify(this.campuses)));
  }

  async addCampus(campusData: Omit<Campus, 'id'>): Promise<Campus> {
    const newCampus: Campus = { ...campusData, id: `campus-${Date.now()}` };
    this.campuses = [newCampus, ...this.campuses];
    return this.simulateLatency(JSON.parse(JSON.stringify(newCampus)));
  }

  async updateCampus(updatedCampus: Campus): Promise<Campus> {
    this.campuses = this.campuses.map(c => c.id === updatedCampus.id ? updatedCampus : c);
    return this.simulateLatency(JSON.parse(JSON.stringify(updatedCampus)));
  }
  
  async deleteCampus(campusId: string): Promise<void> {
    if (this.routes.some(route => route.campusId === campusId)) {
        return Promise.reject(new Error("This campus is used by one or more routes and cannot be deleted."));
    }
    this.campuses = this.campuses.filter(c => c.id !== campusId);
    return this.simulateLatency(undefined);
  }


  // Service Record CRUD
  async addServiceRecord(busId: string, recordData: Omit<ServiceRecord, 'id'>): Promise<ServiceRecord> {
    const newRecord: ServiceRecord = { ...recordData, id: `sr-${Date.now()}` };
    this.buses = this.buses.map(bus => 
      bus.id === busId 
        ? { ...bus, serviceHistory: [...bus.serviceHistory, newRecord].sort((a, b) => new Date(b.date.split('/').reverse().join('-')).getTime() - new Date(a.date.split('/').reverse().join('-')).getTime()) } 
        : bus
    );
    return this.simulateLatency(JSON.parse(JSON.stringify(newRecord)));
  }
  
  async updateServiceRecord(busId: string, updatedRecord: ServiceRecord): Promise<ServiceRecord> {
    this.buses = this.buses.map(bus => {
        if (bus.id === busId) {
            const updatedHistory = bus.serviceHistory.map(r => r.id === updatedRecord.id ? updatedRecord : r);
            return { ...bus, serviceHistory: updatedHistory.sort((a, b) => new Date(b.date.split('/').reverse().join('-')).getTime() - new Date(a.date.split('/').reverse().join('-')).getTime()) };
        }
        return bus;
    });
    return this.simulateLatency(JSON.parse(JSON.stringify(updatedRecord)));
  }

  async deleteServiceRecord(busId: string, recordId: string): Promise<void> {
     this.buses = this.buses.map(bus => {
          if (bus.id === busId) {
              const updatedHistory = bus.serviceHistory.filter(r => r.id !== recordId);
              return { ...bus, serviceHistory: updatedHistory };
          }
          return bus;
      });
      return this.simulateLatency(undefined);
  }

  // Student Application Management
  async submitApplication(applicationData: Omit<StudentApplication, 'id' | 'applicationDate' | 'status'>): Promise<StudentApplication> {
      const newApplication: StudentApplication = {
          ...applicationData,
          id: `app-${Date.now()}`,
          applicationDate: new Date().toISOString(),
          status: 'pending'
      };
      this.studentApplications.unshift(newApplication);
      console.log('New Application Submitted:', newApplication);
      console.log('All Applications:', this.studentApplications);
      return this.simulateLatency(JSON.parse(JSON.stringify(newApplication)));
  }

  async getApplications(): Promise<StudentApplication[]> {
    return this.simulateLatency(JSON.parse(JSON.stringify(this.studentApplications.sort((a, b) => new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime()))));
  }

  async updateApplicationStatus(applicationId: string, status: 'approved' | 'rejected'): Promise<StudentApplication> {
      let updatedApplication: StudentApplication | undefined;
      this.studentApplications = this.studentApplications.map(app => {
          if (app.id === applicationId) {
              updatedApplication = { ...app, status };
              return updatedApplication;
          }
          return app;
      });

      if (!updatedApplication) {
          throw new Error('Application not found');
      }

      console.log(`Application ${applicationId} status updated to ${status}`);
      return this.simulateLatency(JSON.parse(JSON.stringify(updatedApplication)));
  }
}