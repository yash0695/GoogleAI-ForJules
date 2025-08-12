
import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import Button from '../components/Button';
import { useApi } from '../contexts/ApiContext';
import { StudentApplication, Campus } from '../types';
import { usePaginatedData } from '../hooks/usePaginatedData';
import Pagination from '../components/Pagination';
import { ThumbsUp, ThumbsDown, Clock, CheckCircle2, XCircle } from 'lucide-react';
import Loader from '../components/Loader';

const ApplicationsPage: React.FC = () => {
    const api = useApi();
    const [applications, setApplications] = useState<StudentApplication[]>([]);
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [appsData, campusesData] = await Promise.all([
                api.getApplications(),
                api.getCampuses(),
            ]);
            setApplications(appsData);
            setCampuses(campusesData);
        } catch (error) {
            console.error("Failed to fetch application data", error);
            alert("Could not load application data.");
        } finally {
            setIsLoading(false);
        }
    }, [api]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const initialFilters = { status: 'All', campusId: 'All' };

    const filterFn = (app: StudentApplication, filters: typeof initialFilters): boolean => {
        return (
            (filters.status === 'All' || app.status === filters.status) &&
            (filters.campusId === 'All' || app.campusId === filters.campusId)
        );
    };

    const { paginatedData, filters, setFilters, paginationProps } = usePaginatedData({
        data: applications,
        filterFn,
        initialFilters
    });

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleAction = async (appId: string, newStatus: 'approved' | 'rejected') => {
        setActionLoading(appId);
        try {
            await api.updateApplicationStatus(appId, newStatus);
            await fetchData(); // Refresh data
        } catch (error) {
            console.error(`Failed to ${newStatus} application`, error);
            alert(`Could not ${newStatus} the application.`);
        } finally {
            setActionLoading(null);
        }
    };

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

    return (
        <>
            <Header title="Student Applications" />

            <div className="bg-surface p-4 rounded-lg shadow-md mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-text-secondary mb-1">Status</label>
                        <select name="status" id="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent">
                            <option value="All">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="campusId" className="block text-sm font-medium text-text-secondary mb-1">Campus</label>
                        <select name="campusId" id="campusId" value={filters.campusId} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent">
                            <option value="All">All Campuses</option>
                            {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <Button variant="secondary" onClick={() => setFilters(initialFilters)}>Clear Filters</Button>
                </div>
            </div>

            <div className="bg-surface p-6 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr>
                                <th className="p-3 text-sm font-semibold tracking-wide">Student Details</th>
                                <th className="p-3 text-sm font-semibold tracking-wide">Route Details</th>
                                <th className="p-3 text-sm font-semibold tracking-wide">Stops</th>
                                <th className="p-3 text-sm font-semibold tracking-wide text-center">Status</th>
                                <th className="p-3 text-sm font-semibold tracking-wide text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="text-center py-12"><Loader size="md" /></td></tr>
                            ) : paginatedData.length > 0 ? paginatedData.map((app) => (
                                <tr key={app.id} className="border-b border-gray-200 hover:bg-hover-gray">
                                    <td className="p-3">
                                        <div className="font-medium text-text-primary">{app.studentName}</div>
                                        <div className="text-sm text-text-secondary font-mono">{app.studentUin}</div>
                                        <div className="text-xs text-gray-500">{app.contactNumber}</div>
                                    </td>
                                    <td className="p-3">
                                        <div className="font-medium text-text-primary">{app.routeName}</div>
                                        <div className="text-sm text-text-secondary">{campuses.find(c => c.id === app.campusId)?.name}</div>
                                        <div className="text-xs text-gray-500 font-mono mt-1">{app.routeId}</div>
                                    </td>
                                    <td className="p-3 text-sm text-text-secondary">
                                        <div><strong>From:</strong> {app.pickupStop}</div>
                                        <div><strong>To:</strong> {app.dropoffStop}</div>
                                    </td>
                                    <td className="p-3 text-center"><StatusBadge status={app.status} /></td>
                                    <td className="p-3 text-center">
                                        {app.status === 'pending' ? (
                                            <div className="flex justify-center gap-2">
                                                <Button
                                                    variant="primary"
                                                    onClick={() => handleAction(app.id, 'approved')}
                                                    isLoading={actionLoading === app.id}
                                                    disabled={!!actionLoading}
                                                    className="!px-2 !py-1 !text-xs !bg-green-500 hover:!bg-green-600 focus:!ring-green-500"
                                                >
                                                    <ThumbsUp size={14} />
                                                </Button>
                                                <Button
                                                    variant="warn"
                                                    onClick={() => handleAction(app.id, 'rejected')}
                                                    isLoading={actionLoading === app.id}
                                                    disabled={!!actionLoading}
                                                    className="!px-2 !py-1 !text-xs"
                                                >
                                                    <ThumbsDown size={14} />
                                                </Button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400">No actions</span>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={5} className="text-center py-12">
                                    <h3 className="text-xl font-semibold text-text-primary">No Applications Found</h3>
                                    <p className="text-text-secondary mt-2">Try adjusting your filters.</p>
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination {...paginationProps} />
            </div>
        </>
    );
};

export default ApplicationsPage;
