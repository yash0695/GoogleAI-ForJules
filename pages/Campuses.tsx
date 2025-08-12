
import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { Campus } from '../types';
import { Plus, Trash2, Edit } from 'lucide-react';
import { useApi } from '../contexts/ApiContext';
import { usePaginatedData } from '../hooks/usePaginatedData';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';

const CampusesPage: React.FC = () => {
    const api = useApi();
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCampus, setEditingCampus] = useState<Campus | null>(null);

    const initialCampusState: Omit<Campus, 'id'> = { name: '', address: '' };
    const [campusData, setCampusData] = useState(initialCampusState);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await api.getCampuses();
            setCampuses(data);
        } catch (e) {
            console.error("Failed to fetch campuses", e);
            alert("Could not load campus data.");
        } finally {
            setIsLoading(false);
        }
    }, [api]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const { paginatedData, paginationProps } = usePaginatedData<Campus>({
        data: campuses,
        filterFn: () => true, // No filters for this page
        initialFilters: {},
    });

    const openModal = (campus: Campus | null = null) => {
        if (campus) {
            setEditingCampus(campus);
            setCampusData(campus);
        } else {
            setEditingCampus(null);
            setCampusData(initialCampusState);
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCampus(null);
        setCampusData(initialCampusState);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setCampusData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!campusData.name || !campusData.address) {
            alert('Please fill out both name and address.');
            return;
        }

        try {
            if (editingCampus) {
                await api.updateCampus({ ...editingCampus, ...campusData });
            } else {
                await api.addCampus(campusData);
            }
            await fetchData();
        } catch (err) {
            console.error("Failed to save campus", err);
            alert("Failed to save campus.");
        }
        closeModal();
    };

    const handleDelete = async (campusId: string) => {
        if (window.confirm('Are you sure you want to delete this campus?')) {
            try {
                await api.deleteCampus(campusId);
                await fetchData();
            } catch (error: any) {
                alert(error.message);
            }
        }
    };

    return (
        <>
            <Header title="Manage Campuses">
                <Button onClick={() => openModal()}>
                    <Plus size={16} className="mr-2" />
                    Add Campus
                </Button>
            </Header>

            <div className="bg-surface p-6 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr>
                                <th className="p-3 text-sm font-semibold tracking-wide">Campus Name</th>
                                <th className="p-3 text-sm font-semibold tracking-wide">Address</th>
                                <th className="p-3 text-sm font-semibold tracking-wide text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={3} className="text-center py-12"><Loader size="md" /></td></tr>
                            ) : paginatedData.length > 0 ? paginatedData.map((campus) => (
                                <tr key={campus.id} className="border-b border-gray-200 hover:bg-hover-gray">
                                    <td className="p-3 font-medium text-text-primary">{campus.name}</td>
                                    <td className="p-3 text-text-secondary">{campus.address}</td>
                                    <td className="p-3 text-center">
                                        <button title="Edit Campus" onClick={() => openModal(campus)} className="text-accent p-1 hover:text-orange-500"><Edit size={16} /></button>
                                        <button title="Delete Campus" onClick={() => handleDelete(campus.id)} className="text-error p-1 hover:text-red-700 ml-2"><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={3} className="text-center py-12">
                                        <h3 className="text-xl font-semibold text-text-primary">No Campuses Found</h3>
                                        <p className="text-text-secondary mt-2">Click "Add Campus" to get started.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination {...paginationProps} />
            </div>

            <Modal title={editingCampus ? 'Edit Campus' : 'Add New Campus'} isOpen={isModalOpen} onClose={closeModal}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-1">Campus Name</label>
                        <input type="text" name="name" id="name" value={campusData.name} onChange={handleInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" placeholder="e.g., Main Campus" />
                    </div>
                    <div>
                        <label htmlFor="address" className="block text-sm font-medium text-text-secondary mb-1">Address</label>
                        <textarea name="address" id="address" value={campusData.address} onChange={handleInputChange} required rows={3} className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" placeholder="e.g., 123 University Ave, Knowledge City"></textarea>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                        <Button type="submit">{editingCampus ? 'Update Campus' : 'Add Campus'}</Button>
                    </div>
                </form>
            </Modal>
        </>
    );
};

export default CampusesPage;
