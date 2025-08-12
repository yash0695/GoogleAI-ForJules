
import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import DashboardCard from '../components/DashboardCard';
import { Bus, MapPinned, Users } from 'lucide-react';
import { useApi } from '../contexts/ApiContext';
import { Bus as BusType, RouteInfo } from '../types';
import Loader from '../components/Loader';


const Dashboard: React.FC = () => {
  const api = useApi();
  const [buses, setBuses] = useState<BusType[]>([]);
  const [routes, setRoutes] = useState<RouteInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [busData, routeData] = await Promise.all([
        api.getBuses(),
        api.getRoutes(),
      ]);
      setBuses(busData);
      setRoutes(routeData);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setIsLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalStudents = buses.reduce((acc, bus) => acc + (bus.status === 'Active' ? bus.capacity : 0), 0);
  const activeBuses = buses.filter(bus => bus.status === 'Active').length;

  if (isLoading) {
    return (
        <>
            <Header title="Dashboard" />
            <div className="flex items-center justify-center h-64">
                <Loader size="md" />
            </div>
        </>
    );
  }

  return (
    <>
      <Header title="Dashboard" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          icon={<Bus size={24} className="text-white" />}
          title="Active Buses"
          value={`${activeBuses} / ${buses.length}`}
          colorClass="bg-primary"
        />
        <DashboardCard
          icon={<MapPinned size={24} className="text-white" />}
          title="Total Routes"
          value={routes.length}
          colorClass="bg-accent"
        />
        <DashboardCard
          icon={<Users size={24} className="text-white" />}
          title="Current Capacity"
          value={totalStudents.toLocaleString()}
          colorClass="bg-blue-500"
        />
      </div>

      <div className="mt-8 bg-surface p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Quick Look</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface">
              <tr>
                <th className="p-3 text-sm font-semibold tracking-wide">Route Name</th>
                <th className="p-3 text-sm font-semibold tracking-wide">Assigned Bus</th>
                <th className="p-3 text-sm font-semibold tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody>
              {routes.slice(0, 5).map((route, index) => {
                 const bus = buses.find(b => b.id === route.assignedBusId);
                 const status = bus ? bus.status : 'Unassigned';
                 return (
                    <tr key={route.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-surface/50'} border-b border-gray-200 hover:bg-hover-gray`}>
                        <td className="p-3 text-sm text-text-primary">{route.name}</td>
                        <td className="p-3 text-sm text-text-secondary">{bus ? `${bus.busNumber} (${bus.driver.name})` : 'N/A'}</td>
                        <td className="p-3 text-sm">
                           <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                               status === 'Active' ? 'bg-green-100 text-green-800' : 
                               status === 'Maintenance' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-200 text-gray-800'
                           }`}>{status}</span>
                        </td>
                    </tr>
                 )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
