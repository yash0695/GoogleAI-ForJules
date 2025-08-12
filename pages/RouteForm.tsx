
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Button from '../components/Button';
import { useApi } from '../contexts/ApiContext';
import { RouteInfo, RouteStop, Bus, Campus } from '../types';
import { Plus, Trash2, GripVertical, MessageSquareText } from 'lucide-react';
import RouteTimeline from '../components/RouteTimeline';
import GoogleMapPreview from '../components/GoogleMapPreview';
import Loader from '../components/Loader';

const RouteForm: React.FC = () => {
  const navigate = useNavigate();
  const { routeId } = useParams();
  const api = useApi();
  
  const initialNewRouteState: RouteInfo = {
    id: '',
    name: '',
    stops: [{ name: '', time: '', notes: '' }, { name: '', time: '', notes: '' }],
    assignedBusId: '',
    campusId: '',
    shift: 'Morning',
  };
  
  const [route, setRoute] = useState<RouteInfo>(initialNewRouteState);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [allRoutes, setAllRoutes] = useState<RouteInfo[]>([]);
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const fetchData = useCallback(async (currentRouteId?: string) => {
    setIsLoading(true);
    try {
        const [routesData, busesData, campusesData] = await Promise.all([
            api.getRoutes(),
            api.getBuses(),
            api.getCampuses(),
        ]);
        setAllRoutes(routesData);
        setBuses(busesData);
        setCampuses(campusesData);

        if (currentRouteId) {
            const existingRoute = routesData.find(r => r.id === currentRouteId);
            if (existingRoute) {
                setRoute(existingRoute);
                setIsEditMode(true);
            } else {
                setError("Route not found. You've been redirected to create a new one.");
                navigate('/routes/new');
            }
        } else {
            setRoute(initialNewRouteState);
            setIsEditMode(false);
        }

    } catch (e) {
        console.error("Failed to fetch form data", e);
        setError("Failed to load necessary data. Please try again.");
    } finally {
        setIsLoading(false);
    }
  }, [api, navigate]);


  useEffect(() => {
    fetchData(routeId);
  }, [routeId, fetchData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setRoute(prev => ({ ...prev, [name]: value }));
  };

  const handleStopChange = (index: number, field: keyof RouteStop, value: string) => {
    const updatedStops = route.stops.map((stop, i) => 
      i === index ? { ...stop, [field]: value } : stop
    );
    setRoute(prev => ({ ...prev, stops: updatedStops }));
  };

  const handleAddStop = () => {
    setRoute(prev => ({ ...prev, stops: [...prev.stops, { name: '', time: '', notes: '' }] }));
  };

  const handleRemoveStop = (index: number) => {
    const updatedStops = route.stops.filter((_, i) => i !== index);
    setRoute(prev => ({ ...prev, stops: updatedStops }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isEditMode && allRoutes.some(r => r.id.trim().toLowerCase() === route.id.trim().toLowerCase())) {
        setError(`Route ID "${route.id}" already exists. Please use a unique ID.`);
        return;
    }

    const finalStops = route.stops.filter(s => s.name.trim() !== '' && s.time.trim() !== '');
    if (!route.id.trim() || !route.name.trim() || !route.assignedBusId || !route.campusId || !route.shift) {
        setError("Please fill all the main route details: ID, Name, Campus, Shift, and Assigned Bus.");
        return;
    }

    if (finalStops.length < 2) {
        setError("Please add at least two valid stops with a name and time.");
        return;
    }
    
    const routeData = { ...route, stops: finalStops };

    try {
        if (isEditMode) {
            await api.updateRoute(routeData);
        } else {
            await api.addRoute(routeData);
        }
        navigate('/routes');
    } catch (err) {
        console.error("Failed to save route", err);
        setError("An error occurred while saving the route. Please try again.");
    }
  };

  const validStopsForPreview = route.stops.filter(s => s.name && s.time);
  const selectedCampusForPreview = campuses.find(c => c.id === route.campusId);

  if (isLoading) {
    return (
        <>
            <Header title={routeId ? 'Edit Route' : 'Create New Route'} />
            <div className="flex items-center justify-center h-96">
                <Loader size="md" />
            </div>
        </>
    );
  }

  return (
    <>
      <Header title={isEditMode ? 'Edit Route' : 'Create New Route'} />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="bg-surface p-6 md:p-8 rounded-lg shadow-md w-full">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-b pb-6">
              <h2 className="text-xl font-semibold text-text-primary mb-4">Route Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="id" className="block text-sm font-medium text-text-secondary mb-1">Route ID</label>
                  <input type="text" name="id" id="id" value={route.id} onChange={handleInputChange} required className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent disabled:bg-gray-100" placeholder="e.g., R-01" readOnly={isEditMode} />
                </div>
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-1">Route Name</label>
                  <input type="text" name="name" id="name" value={route.name} onChange={handleInputChange} required className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent" placeholder="e.g., Morning Campus Express"/>
                </div>
                <div>
                  <label htmlFor="shift" className="block text-sm font-medium text-text-secondary mb-1">Shift</label>
                  <select name="shift" id="shift" value={route.shift} onChange={handleInputChange} required className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent">
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="campusId" className="block text-sm font-medium text-text-secondary mb-1">Campus</label>
                  <select name="campusId" id="campusId" value={route.campusId} onChange={handleInputChange} required className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent">
                    <option value="" disabled>Select a campus</option>
                    {campuses.map(campus => (
                      <option key={campus.id} value={campus.id}>{campus.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="assignedBusId" className="block text-sm font-medium text-text-secondary mb-1">Assign Bus</label>
                  <select name="assignedBusId" id="assignedBusId" value={route.assignedBusId} onChange={handleInputChange} required className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent">
                    <option value="" disabled>Select a bus</option>
                    {buses.filter(b => b.status === 'Active').map(bus => (
                      <option key={bus.id} value={bus.id}>{bus.busNumber} - {bus.driver.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-semibold text-text-primary mb-4">Stops & Schedule</h2>
              <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-2">
                {route.stops.map((stop, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg border relative">
                      <div className="flex flex-col sm:flex-row items-center gap-3">
                          <GripVertical size={20} className="text-gray-400 flex-shrink-0 hidden sm:block" />
                          <div className="flex-grow w-full">
                              <label className="text-xs text-text-secondary">Stop {index + 1} Name</label>
                              <input type="text" placeholder="e.g., Library" value={stop.name} onChange={(e) => handleStopChange(index, 'name', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent" />
                          </div>
                          <div className="w-full sm:w-auto">
                             <label className="text-xs text-text-secondary">Time</label>
                             <input type="time" value={stop.time} onChange={(e) => handleStopChange(index, 'time', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent" />
                          </div>
                          {route.stops.length > 1 && (
                            <button type="button" onClick={() => handleRemoveStop(index)} className="p-2 text-error hover:bg-error/10 rounded-full absolute top-1 right-1 sm:static">
                                <Trash2 size={16} />
                            </button>
                          )}
                      </div>
                      <div className="flex items-start gap-3 mt-2 sm:pl-8">
                           <MessageSquareText size={16} className="text-gray-400 flex-shrink-0 mt-1" />
                           <div className="flex-grow">
                               <input type="text" placeholder="Add a note (optional)" value={stop.notes || ''} onChange={(e) => handleStopChange(index, 'notes', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent text-sm" />
                          </div>
                      </div>
                  </div>
                ))}
              </div>
              <Button type="button" variant="secondary" className="mt-4 text-sm" onClick={handleAddStop}><Plus size={16} className="mr-2"/>Add Another Stop</Button>
            </div>
            
            {error && <p className="text-sm text-center text-error bg-red-50 p-3 rounded-md">{error}</p>}
            
            <div className="flex justify-end gap-3 pt-4 border-t mt-6">
              <Button type="button" variant="secondary" onClick={() => navigate('/routes')}>Cancel</Button>
              <Button type="submit">{isEditMode ? 'Update Route' : 'Create Route'}</Button>
            </div>
          </form>
        </div>

        <div className="lg:sticky top-8">
            <div className="bg-surface p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-text-primary mb-4 border-b pb-3">Live Preview</h2>
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-medium text-text-primary mb-3">Route Timeline</h3>
                        <div className="max-h-[30vh] overflow-y-auto pr-2">
                          <RouteTimeline stops={validStopsForPreview} />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-medium text-text-primary mb-3">Map Preview</h3>
                        <div className="rounded-lg overflow-hidden border">
                            <GoogleMapPreview stops={validStopsForPreview.map(s => s.name)} campusAddress={selectedCampusForPreview?.address} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </>
  );
};

export default RouteForm;
