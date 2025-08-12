
import React, { useState, useEffect, useCallback } from 'react';
import Header from '../../components/Header';
import { useAuth } from '../../contexts/AuthContext';
import { useApi } from '../../contexts/ApiContext';
import { RouteInfo, Bus, Campus, StudentApplication } from '../../types';
import { MapPinned, Clock, Users, Building2, Bus as BusIcon, Sun, Moon, Sunset, CheckCircle2, XCircle, Info } from 'lucide-react';
import Button from '../../components/Button';
import ApplicationModal from '../../components/student/ApplicationModal';
import Loader from '../../components/Loader';

type Shift = 'All' | 'Morning' | 'Afternoon' | 'Evening';

const StatusBadge: React.FC<{ status: StudentApplication['status'] }> = ({ status }) => {
    const styles = {
        pending: 'bg-yellow-100 text-yellow-800',
        approved: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800',
    };
    const icons = {
        pending: <Clock size={14} className="mr-1.5" />,
        approved: <CheckCircle2 size={14} className="mr-1.5" />,
        rejected: <XCircle size={14} className="mr-1.5" />,
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
            {icons[status]}
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};


const StudentDashboard: React.FC = () => {
    const { user } = useAuth();
    const api = useApi();
    
    const [allRoutes, setAllRoutes] = useState<RouteInfo[]>([]);
    const [buses, setBuses] = useState<Bus[]>([]);
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [myApplications, setMyApplications] = useState<StudentApplication[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [selectedShift, setSelectedShift] = useState<Shift>('All');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRoute, setSelectedRoute] = useState<RouteInfo | null>(null);
    const [applicationStatus, setApplicationStatus] = useState<'idle' | 'success'>('idle');

    const fetchData = useCallback(async () => {
        if (!user || !user.campusId) return;
        setIsLoading(true);
        try {
            const [routesData, busesData, campusesData, appsData] = await Promise.all([
                api.getRoutes(),
                api.getBuses(),
                api.getCampuses(),
                api.getApplications(),
            ]);
            const studentCampusRoutes = routesData.filter(route => route.campusId === user.campusId);
            const studentApplications = appsData.filter(app => app.studentId === user.id);
            setAllRoutes(studentCampusRoutes);
            setBuses(busesData);
            setCampuses(campusesData);
            setMyApplications(studentApplications);
        } catch (error) {
            console.error("Failed to fetch student dashboard data", error);
        } finally {
            setIsLoading(false);
        }
    }, [api, user]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleApplyClick = (route: RouteInfo) => {
        setSelectedRoute(route);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedRoute(null);
    }
    
    const handleApplicationSuccess = () => {
        setApplicationStatus('success');
        handleModalClose();
        fetchData(); // Refresh data to show new application
        setTimeout(() => setApplicationStatus('idle'), 5000); // Reset after 5 seconds
    }
    
    const campusName = campuses.find(c => c.id === user?.campusId)?.name || 'your campus';
    const availableRoutes = allRoutes.filter(route => selectedShift === 'All' || route.shift === selectedShift);
    
    const hasActiveApplication = myApplications.some(app => app.status === 'pending' || app.status === 'approved');

    const shiftFilters: {name: Shift, icon: React.FC<any>}[] = [
        { name: 'All', icon: MapPinned },
        { name: 'Morning', icon: Sun },
        { name: 'Afternoon', icon: Sunset },
        { name: 'Evening', icon: Moon }
    ];

    if (isLoading) {
        return (
            <>
                <Header title="Student Dashboard" />
                <div className="flex items-center justify-center h-64">
                    <Loader size="md" />
                </div>
            </>
        );
    }

    return (
        <>
            <Header title="Student Dashboard">
                 <div className="text-right">
                    <p className="text-lg text-text-primary">Welcome, {user?.name}!</p>
                    <p className="text-sm text-text-secondary">Showing routes for {campusName}</p>
                </div>
            </Header>

            {applicationStatus === 'success' && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6" role="alert">
                    <p className="font-bold">Application Submitted!</p>
                    <p>Your application for the selected route has been received. You can check its status below.</p>
                </div>
            )}

            {myApplications.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-text-primary mb-4">My Applications</h2>
                    <div className="bg-surface p-4 rounded-lg shadow-md">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr>
                                        <th className="p-3 text-sm font-semibold tracking-wide">Route</th>
                                        <th className="p-3 text-sm font-semibold tracking-wide">Applied On</th>
                                        <th className="p-3 text-sm font-semibold tracking-wide text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myApplications.map(app => (
                                        <tr key={app.id} className="border-b border-gray-200">
                                            <td className="p-3">
                                                <div className="font-medium text-text-primary">{app.routeName}</div>
                                                <div className="text-xs text-text-secondary">{app.pickupStop} to {app.dropoffStop}</div>
                                            </td>
                                            <td className="p-3 text-sm text-text-secondary">
                                                {new Date(app.applicationDate).toLocaleDateString()}
                                            </td>
                                            <td className="p-3 text-center">
                                                <StatusBadge status={app.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Available Routes</h2>
                <div className="mb-6 bg-surface p-3 rounded-lg shadow-sm border flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-text-secondary mr-2">Filter by Shift:</span>
                    {shiftFilters.map(filter => (
                        <Button 
                            key={filter.name} 
                            variant={selectedShift === filter.name ? 'primary' : 'secondary'}
                            onClick={() => setSelectedShift(filter.name)}
                            className="!py-1.5 !px-3 !text-sm"
                        >
                            <filter.icon size={16} className="mr-1.5" />
                            {filter.name}
                        </Button>
                    ))}
                </div>

                 {hasActiveApplication && (
                    <div className="bg-blue-50 border-l-4 border-blue-400 text-blue-800 p-4 rounded-md mb-6 flex items-start gap-3" role="alert">
                         <Info size={20} className="mt-0.5"/>
                        <div>
                            <p className="font-bold">Application in Progress</p>
                            <p className="text-sm">You already have an active (pending or approved) application. Applying for new routes is disabled until your current application is resolved.</p>
                        </div>
                    </div>
                )}
            </div>

            {availableRoutes.length === 0 ? (
                 <div className="text-center py-12 bg-surface rounded-lg shadow-md">
                    <MapPinned size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-2xl font-semibold text-text-primary">No Routes Found</h3>
                    <p className="text-text-secondary mt-2">
                        There are currently no {selectedShift !== 'All' ? selectedShift.toLowerCase() : ''} routes for {campusName}.
                    </p>
                 </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {availableRoutes.map(route => {
                        const bus = buses.find(b => b.id === route.assignedBusId);
                        return (
                            <div key={route.id} className={`bg-surface rounded-lg shadow-md p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-300 ${hasActiveApplication ? 'opacity-60' : ''}`}>
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-xl font-bold text-text-primary">{route.name}</h3>
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                            route.shift === 'Morning' ? 'bg-blue-100 text-blue-800' :
                                            route.shift === 'Afternoon' ? 'bg-orange-100 text-orange-800' :
                                            'bg-indigo-100 text-indigo-800'
                                        }`}>{route.shift}</span>
                                    </div>
                                    <p className="font-mono text-xs bg-gray-200 text-gray-700 inline-block px-2 py-1 rounded my-2">{route.id}</p>
                                    
                                    <div className="mt-4 space-y-3 text-sm text-text-secondary border-t pt-4">
                                        <div className="flex items-center"><Clock size={16} className="mr-3 text-primary" /> {route.stops.length} stops on this route.</div>
                                        {bus && (
                                          <>
                                            <div className="flex items-center"><BusIcon size={16} className="mr-3 text-primary" /> Bus {bus.busNumber} ({bus.make})</div>
                                            <div className="flex items-center"><Users size={16} className="mr-3 text-primary" /> Capacity: {bus.capacity} seats</div>
                                          </>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <Button onClick={() => handleApplyClick(route)} className="w-full" disabled={hasActiveApplication} title={hasActiveApplication ? 'You already have an active application' : 'Apply for this route'}>
                                        {hasActiveApplication ? 'Application Submitted' : 'Apply for Spot'}
                                    </Button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {selectedRoute && user && (
                <ApplicationModal 
                    isOpen={isModalOpen} 
                    onClose={handleModalClose}
                    route={selectedRoute}
                    user={user}
                    onSuccess={handleApplicationSuccess}
                />
            )}
        </>
    );
};

export default StudentDashboard;
