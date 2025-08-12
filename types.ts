export interface ServiceRecord {
  id: string;
  date: string; // DD/MM/YYYY
  serviceType: string;
  details: string;
  cost: number; // in INR
  invoiceUrl?: string;
}

export interface Driver {
  name: string;
  mobileNumber: string;
}

export interface Bus {
  id:string;
  busNumber: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  capacity: number;
  driver: Driver;
  status: 'Active' | 'Maintenance' | 'Inactive';
  serviceHistory: ServiceRecord[];
}

// New interface for Campuses
export interface Campus {
  id: string;
  name: string;
  address: string;
}

// Updated interface for a single stop with time and notes
export interface RouteStop {
  name: string;
  time: string; // HH:MM format
  notes?: string;
}

// Updated RouteInfo interface
export interface RouteInfo {
  id:string;
  name: string;
  stops: RouteStop[];
  assignedBusId: string; // Now mandatory
  campusId: string; // Now mandatory
  shift: 'Morning' | 'Afternoon' | 'Evening';
}

// --- New Types for Student Login and Application ---

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'student';
  campusId?: string; // Required for students
}

export interface StudentApplication {
  id: string;
  studentUin: string; // The university ID number from the form
  studentId: string; // The user's auth ID
  studentName: string;
  contactNumber: string;
  routeId: string;
  routeName: string;
  campusId: string;
  pickupStop: string;
  dropoffStop: string;
  applicationDate: string; // ISO string
  status: 'pending' | 'approved' | 'rejected';
}