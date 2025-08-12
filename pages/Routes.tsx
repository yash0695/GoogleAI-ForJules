
import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Button from '../components/Button';
import { RouteInfo, Bus, Campus } from '../types';
import { Plus, Trash2, Edit, Map, X, Building2, Bus as BusIcon, Phone } from 'lucide-react';
import { useApi } from '../contexts/ApiContext';
import RouteTimeline from '../components/RouteTimeline';
import GoogleMapPreview from '../components/GoogleMapPreview';
import { usePaginatedData } from '../hooks/usePaginatedData';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';


const RoutesPage: React.FC = () => {
  const api = useApi();
  const navigate = useNavigate();

  const [routes, setRoutes] = useState<RouteInfo[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<RouteInfo | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [routesData, busesData, campusesData] = await Promise.all([
        api.getRoutes(),
        api.getBuses(),
        api.getCampuses(),
      ]);
      setRoutes(routesData);
      setBuses(busesData);
      setCampuses(campusesData);
    } catch (e) {
      console.error("Failed to fetch routes data", e);
      alert("Failed to load page data.");
    } finally {
      setIsLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);


  const initialFilters = {
    routeName: '',
    routeId: '',
    assignedBusId: 'All',
    campusId: 'All',
  };
  const filterFn = useCallback((route: RouteInfo, filters: typeof initialFilters): boolean => {
    return (
      (filters.routeName === '' || route.name.toLowerCase().includes(filters.routeName.toLowerCase())) &&
      (filters.routeId === '' || route.id.toLowerCase().includes(filters.routeId.toLowerCase())) &&
      (filters.assignedBusId === 'All' || route.assignedBusId === filters.assignedBusId) &&
      (filters.campusId === 'All' || route.campusId === filters.campusId)
    );
  }, []);
  const { paginatedData: paginatedRoutes, filters, setFilters, paginationProps } = usePaginatedData({ data: routes, filterFn, initialFilters });


  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };
  
  const openPreview = (route: RouteInfo) => {
    setSelectedRoute(route);
    setIsPreviewModalOpen(true);
  }

  const handleEdit = (routeId: string) => {
    navigate(`/routes/edit/${routeId}`);
  };

  const handleDelete = async (routeId: string) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      try {
        await api.deleteRoute(routeId);
        await fetchData();
      } catch (e) {
        console.error("Failed to delete route", e);
        alert("Could not delete route.");
      }
    }
  };

  return (
    <>
      <Header title="Manage Routes">
        <Button onClick={() => navigate('/routes/new')}>
          <Plus size={16} className="mr-2" />
          Add Route
        </Button>
      </Header>

      <div className="bg-surface p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label htmlFor="routeName" className="block text-sm font-medium text-text-secondary mb-1">Route Name</label>
            <input 
              type="text"
              id="routeName"
              name="routeName"
              placeholder="e.g., Campus Loop"
              value={filters.routeName}
              onChange={handleFilterChange}
              className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent"
            />
          </div>
          <div>
            <label htmlFor="routeId" className="block text-sm font-medium text-text-secondary mb-1">Route ID</label>
            <input 
              type="text"
              id="routeId"
              name="routeId"
              placeholder="e.g., R-01"
              value={filters.routeId}
              onChange={handleFilterChange}
              className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent"
            />
          </div>
          <div>
            <label htmlFor="campusId" className="block text-sm font-medium text-text-secondary mb-1">Campus</label>
            <select
              id="campusId"
              name="campusId"
              value={filters.campusId}
              onChange={handleFilterChange}
              className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent"
            >
              <option value="All">All Campuses</option>
              {campuses.map(campus => (
                  <option key={campus.id} value={campus.id}>{campus.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="assignedBusId" className="block text-sm font-medium text-text-secondary mb-1">Assigned Bus</label>
            <select
              id="assignedBusId"
              name="assignedBusId"
              value={filters.assignedBusId}
              onChange={handleFilterChange}
              className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent"
            >
              <option value="All">All Buses</option>
              {buses.filter(b => b.status === 'Active').map(bus => (
                  <option key={bus.id} value={bus.id}>{bus.busNumber}</option>
              ))}
            </select>
          </div>
          <Button variant="secondary" onClick={() => setFilters(initialFilters)}>
            Clear Filters
          </Button>
        </div>
      </div>
      
      <div className="bg-surface p-6 rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface">
              <tr>
                <th className="p-3 text-sm font-semibold tracking-wide">Route Details</th>
                <th className="p-3 text-sm font-semibold tracking-wide text-center">Stops</th>
                <th className="p-3 text-sm font-semibold tracking-wide">Assigned Bus</th>
                <th className="p-3 text-sm font-semibold tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={4} className="text-center py-12"><Loader size="md" /></td></tr>
              ) : paginatedRoutes.length > 0 ? paginatedRoutes.map(route => {
                const assignedBus = buses.find(b => b.id === route.assignedBusId);
                const campus = campuses.find(c => c.id === route.campusId);
                return (
                  <tr key={route.id} className="border-b border-gray-200 hover:bg-hover-gray">
                    <td className="p-3">
                      <div className="font-bold text-text-primary">{route.name}</div>
                      {campus && <div className="text-sm text-text-secondary">{campus.name}</div>}
                      <div className="text-xs text-gray-500 font-mono mt-1">{route.id}</div>
                    </td>
                    <td className="p-3 text-text-secondary text-center">{route.stops.length}</td>
                    <td className="p-3">
                      {assignedBus ? (
                        <>
                          <div className="font-medium text-text-primary">{assignedBus.busNumber}</div>
                          <div className="text-sm text-text-secondary">{assignedBus.driver.name}</div>
                        </>
                      ) : (
                        <span className="text-sm text-gray-500">Not Assigned</span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                          <Button variant="secondary" onClick={() => openPreview(route)} className="!py-1 !px-3 !text-xs">
                              <Map size={14} className="mr-1.5" />
                              View
                          </Button>
                          <button onClick={() => handleEdit(route.id)} title="Edit Route" className="text-accent p-2 hover:bg-accent/10 rounded-full"><Edit size={16}/></button>
                          <button onClick={() => handleDelete(route.id)} title="Delete Route" className="text-error p-2 hover:bg-error/10 rounded-full"><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                )
              }) : (
                <tr>
                    <td colSpan={4} className="text-center py-12">
                        <h3 className="text-xl font-semibold text-text-primary">No Routes Found</h3>
                        <p className="text-text-secondary mt-2">Try adjusting your filters or add a new route.</p>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination {...paginationProps} />
      </div>

      {selectedRoute && (
        <div 
          className={`fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center transition-opacity duration-300 ${isPreviewModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div 
            className={`bg-surface rounded-xl shadow-2xl w-full max-w-5xl m-4 transform transition-transform duration-300 ${isPreviewModalOpen ? 'scale-100' : 'scale-95'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-2xl font-bold text-text-primary">{selectedRoute.name}</h2>
              <button onClick={() => setIsPreviewModalOpen(false)} className="text-text-secondary hover:text-text-primary p-2 rounded-full hover:bg-gray-100">
                <X size={24} />
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 max-h-[75vh]">
                <div className="lg:col-span-1 p-6 border-r overflow-y-auto">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">Route Details</h3>
                     
                    <div className="text-sm space-y-3 mb-6">
                        <div className="flex items-center">
                           <span className="font-mono bg-gray-200 text-gray-700 px-2 py-1 rounded-md text-xs mr-3">{selectedRoute.id}</span>
                           <strong>{selectedRoute.stops.length} stops</strong>
                        </div>
                        {(() => {
                            const campus = campuses.find(c => c.id === selectedRoute.campusId);
                            const bus = buses.find(b => b.id === selectedRoute.assignedBusId);
                            return (
                                <>
                                {campus && (
                                    <div className="flex items-start">
                                        <Building2 size={16} className="mr-3 text-gray-500 mt-0.5"/>
                                        <div>
                                            <strong>Campus: </strong>
                                            <span className="ml-1">{campus.name}</span>
                                        </div>
                                    </div>
                                )}
                                {bus && (
                                    <>
                                        <div className="flex items-start">
                                            <BusIcon size={16} className="mr-3 text-gray-500 mt-0.5"/>
                                            <div>
                                                <strong>Bus: </strong>
                                                <span className="ml-1">{bus.busNumber} ({bus.driver.name})</span>
                                            </div>
                                        </div>
                                         <div className="flex items-start">
                                            <Phone size={16} className="mr-3 text-gray-500 mt-0.5"/>
                                            <div>
                                                <strong>Driver Contact: </strong>
                                                <span className="ml-1">{bus.driver.mobileNumber}</span>
                                            </div>
                                        </div>
                                    </>
                                )}
                                </>
                            );
                        })()}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-text-primary mb-4 border-t pt-4">Schedule & Notes</h3>
                    <RouteTimeline stops={selectedRoute.stops} />
                </div>
                <div className="lg:col-span-2 bg-gray-100 p-2">
                    {(() => {
                        const campus = campuses.find(c => c.id === selectedRoute.campusId);
                        return (
                            <GoogleMapPreview 
                                stops={selectedRoute.stops.map(s => s.name).filter(Boolean)} 
                                campusAddress={campus?.address}
                            />
                        );
                    })()}
                </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RoutesPage;
