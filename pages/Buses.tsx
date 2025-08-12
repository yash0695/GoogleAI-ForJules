
import React from 'react';
import { useState, Fragment, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { Bus, ServiceRecord } from '../types';
import { Plus, Trash2, Edit, Wrench } from 'lucide-react';
import { useApi } from '../contexts/ApiContext';
import { usePaginatedData } from '../hooks/usePaginatedData';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';

const Buses: React.FC = () => {
  const api = useApi();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isBusModalOpen, setIsBusModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [editingServiceRecord, setEditingServiceRecord] = useState<ServiceRecord | null>(null);

  const [expandedBusId, setExpandedBusId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
        const data = await api.getBuses();
        setBuses(data);
    } catch(e) {
        console.error("Failed to fetch buses", e);
        alert("Could not load bus data.");
    } finally {
        setIsLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const initialFilters = {
    busNumber: '',
    licensePlate: '',
    driverName: '',
    status: 'All',
  };
  const filterFn = (bus: Bus, filters: typeof initialFilters): boolean => {
    return (
      (filters.busNumber === '' || bus.busNumber.toLowerCase().includes(filters.busNumber.toLowerCase())) &&
      (filters.licensePlate === '' || bus.licensePlate.toLowerCase().includes(filters.licensePlate.toLowerCase())) &&
      (filters.driverName === '' || bus.driver.name.toLowerCase().includes(filters.driverName.toLowerCase())) &&
      (filters.status === 'All' || bus.status === filters.status)
    );
  };

  const { paginatedData: paginatedBuses, filters, setFilters, paginationProps } = usePaginatedData({ 
    data: buses, 
    filterFn, 
    initialFilters 
  });

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const [newBus, setNewBus] = useState<Omit<Bus, 'id' | 'serviceHistory'>>({
    busNumber: '', make: '', model: '', year: new Date().getFullYear(), licensePlate: '', capacity: 40,
    driver: { name: '', mobileNumber: '' }, status: 'Active',
  });
  
  const [newServiceRecord, setNewServiceRecord] = useState<Omit<ServiceRecord, 'id' | 'invoiceUrl'>>({
    date: new Date().toISOString().split('T')[0], serviceType: '', details: '', cost: 0
  });

  const handleBusInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const setBusData = editingBus ? setEditingBus : setNewBus;

    if (name === 'driverName' || name === 'driverMobile') {
        const field = name === 'driverName' ? 'name' : 'mobileNumber';
        setBusData(prev => ({ ...prev!, driver: { ...prev!.driver, [field]: value } }));
    } else {
      const isNumberField = ['capacity', 'year'].includes(name);
      setBusData(prev => ({ ...prev!, [name]: isNumberField && value ? parseInt(value, 10) : value }));
    }
  };
  
  const handleBusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        if (editingBus) {
            await api.updateBus(editingBus);
        } else {
            await api.addBus(newBus);
        }
        await fetchData();
    } catch(err) {
        console.error("Failed to save bus", err);
        alert("Failed to save bus.");
    }
    closeBusModal();
  };

  const openBusModal = (bus: Bus | null = null) => {
    if (bus) {
        setEditingBus({ ...bus });
    } else {
        setEditingBus(null);
        setNewBus({
            busNumber: '', make: '', model: '', year: new Date().getFullYear(), licensePlate: '', capacity: 40,
            driver: { name: '', mobileNumber: '' }, status: 'Active',
        });
    }
    setIsBusModalOpen(true);
  };

  const closeBusModal = () => {
    setIsBusModalOpen(false);
    setEditingBus(null);
  };

  const handleDeleteBus = async (busId: string) => {
    if (window.confirm('Are you sure you want to delete this bus? This action cannot be undone.')) {
        try {
            await api.deleteBus(busId);
            await fetchData();
        } catch (error: any) {
            alert(error.message);
        }
    }
  };
  
  const handleServiceInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const setRecord = editingServiceRecord ? setEditingServiceRecord : setNewServiceRecord;
    setRecord(prev => ({ ...prev!, [name]: name === 'cost' ? parseFloat(value) : value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        setInvoiceFile(e.target.files[0]);
    } else {
        setInvoiceFile(null);
    }
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const serviceData = editingServiceRecord || newServiceRecord;
    if(selectedBusId && serviceData.serviceType && serviceData.date) {
        const [year, month, day] = (serviceData.date.includes('-') ? serviceData.date.split('-') : serviceData.date.split('/').reverse());
        const formattedDate = `${day}/${month}/${year}`;
        
        let invoiceUrl: string | undefined = (serviceData as ServiceRecord).invoiceUrl;
        if (invoiceFile) {
            invoiceUrl = URL.createObjectURL(invoiceFile);
        }

        try {
            if (editingServiceRecord) {
                await api.updateServiceRecord(selectedBusId, { ...editingServiceRecord, date: formattedDate, invoiceUrl });
            } else {
                await api.addServiceRecord(selectedBusId, { ...newServiceRecord, date: formattedDate, invoiceUrl });
            }
            await fetchData();
        } catch(err) {
            console.error("Failed to save service record", err);
            alert("Failed to save service record");
        }
        
        closeServiceModal();
    }
  };

  const openServiceModal = (busId: string, record: ServiceRecord | null = null) => {
    setSelectedBusId(busId);
    setInvoiceFile(null);
    if (record) {
        const [day, month, year] = record.date.split('/');
        setEditingServiceRecord({ ...record, date: `${year}-${month}-${day}` });
    } else {
        setEditingServiceRecord(null);
        setNewServiceRecord({ date: new Date().toISOString().split('T')[0], serviceType: '', details: '', cost: 0 });
    }
    setIsServiceModalOpen(true);
  };

  const closeServiceModal = () => {
    setIsServiceModalOpen(false);
    setEditingServiceRecord(null);
    setSelectedBusId(null);
  };

  const handleDeleteServiceRecord = async (busId: string, recordId: string) => {
    if (window.confirm('Are you sure you want to delete this service record?')) {
        try {
            await api.deleteServiceRecord(busId, recordId);
            await fetchData();
        } catch(err) {
             console.error("Failed to delete service record", err);
            alert("Failed to delete service record");
        }
    }
  };

  return (
    <>
      <Header title="Manage Buses">
        <Button onClick={() => openBusModal()}>
          <Plus size={16} className="mr-2" />
          Add Bus
        </Button>
      </Header>

      <div className="bg-surface p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <input name="busNumber" placeholder="Bus Number" value={filters.busNumber} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent" />
          <input name="licensePlate" placeholder="License Plate" value={filters.licensePlate} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent" />
          <input name="driverName" placeholder="Driver Name" value={filters.driverName} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent" />
          <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent">
            <option value="All">All Statuses</option> <option value="Active">Active</option> <option value="Maintenance">Maintenance</option> <option value="Inactive">Inactive</option>
          </select>
          <Button variant="secondary" onClick={() => setFilters(initialFilters)}>Clear Filters</Button>
        </div>
      </div>

      <div className="bg-surface p-6 rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="p-3 text-sm font-semibold tracking-wide">Bus Details</th><th className="p-3 text-sm font-semibold tracking-wide">Driver</th><th className="p-3 text-sm font-semibold tracking-wide text-center">Capacity</th><th className="p-3 text-sm font-semibold tracking-wide">Status</th><th className="p-3 text-sm font-semibold tracking-wide text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                  <tr><td colSpan={5} className="text-center py-12"><Loader size="md" /></td></tr>
              ) : paginatedBuses.length > 0 ? paginatedBuses.map((bus) => (
                <Fragment key={bus.id}>
                  <tr className="border-b border-gray-200 hover:bg-hover-gray">
                    <td className="p-3"><div className="font-medium text-text-primary">{bus.busNumber}</div><div className="text-sm text-text-secondary">{bus.make} {bus.model} ({bus.year})</div><div className="text-xs text-gray-500 font-mono">{bus.licensePlate}</div></td>
                    <td className="p-3"><div className="font-medium text-text-primary">{bus.driver.name}</div><div className="text-sm text-text-secondary">{bus.driver.mobileNumber}</div></td>
                    <td className="p-3 text-text-secondary text-center">{bus.capacity}</td>
                    <td className="p-3 text-sm"><span className={`px-2 py-1 rounded-full text-xs font-medium ${bus.status === 'Active' ? 'bg-green-100 text-green-800' : bus.status === 'Maintenance' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>{bus.status}</span></td>
                    <td className="p-3 text-center">
                      <button title="Service History" className="text-gray-500 p-1 hover:text-blue-600" onClick={() => setExpandedBusId(expandedBusId === bus.id ? null : bus.id)}><Wrench size={16}/></button>
                      <button title="Edit Bus" className="text-accent p-1 hover:text-orange-500 ml-2" onClick={() => openBusModal(bus)}><Edit size={16}/></button>
                      <button title="Delete Bus" className="text-error p-1 hover:text-red-700 ml-2" onClick={() => handleDeleteBus(bus.id)}><Trash2 size={16}/></button>
                    </td>
                  </tr>
                  {expandedBusId === bus.id && (
                    <tr className="bg-white"><td colSpan={5} className="p-4">
                      <div className="flex justify-between items-center mb-3"><h4 className="text-lg font-semibold text-text-primary">Service History</h4><Button variant="secondary" onClick={() => openServiceModal(bus.id)}><Plus size={16} className="mr-2"/>Add Record</Button></div>
                      {bus.serviceHistory.length > 0 ? (
                        <table className="w-full text-left text-sm">
                          <thead><tr><th className="p-2 font-medium">Date</th><th className="p-2 font-medium">Service</th><th className="p-2 font-medium">Details</th><th className="p-2 font-medium text-right">Cost</th><th className="p-2 font-medium">Invoice</th><th className="p-2 font-medium text-center">Actions</th></tr></thead>
                          <tbody>{bus.serviceHistory.map(record => (<tr key={record.id} className="border-b border-gray-200">
                            <td className="p-2">{record.date}</td><td className="p-2">{record.serviceType}</td><td className="p-2 text-text-secondary">{record.details}</td><td className="p-2 text-right">₹{record.cost.toLocaleString('en-IN')}</td>
                            <td className="p-2">{record.invoiceUrl ? (<a href={record.invoiceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">View</a>) : 'N/A'}</td>
                            <td className="p-2 text-center">
                                <button title="Edit Record" onClick={() => openServiceModal(bus.id, record)} className="text-accent p-1 hover:text-orange-500"><Edit size={16}/></button>
                                <button title="Delete Record" onClick={() => handleDeleteServiceRecord(bus.id, record.id)} className="text-error p-1 hover:text-red-700 ml-2"><Trash2 size={16}/></button>
                            </td>
                          </tr>))}</tbody>
                        </table>
                      ) : (<p className="text-center text-text-secondary py-4">No service history found for this bus.</p>)}
                    </td></tr>
                  )}
                </Fragment>
              )) : (<tr><td colSpan={5} className="text-center py-12"><h3 className="text-xl font-semibold text-text-primary">No Buses Found</h3><p className="text-text-secondary mt-2">Try adjusting your filters or add a new bus.</p></td></tr>)}
            </tbody>
          </table>
        </div>
        <Pagination {...paginationProps} />
      </div>
      
      <Modal title={editingBus ? "Edit Bus" : "Add New Bus"} isOpen={isBusModalOpen} onClose={closeBusModal}>
        <form onSubmit={handleBusSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" name="busNumber" placeholder="Bus Number" value={(editingBus || newBus).busNumber} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <input type="text" name="licensePlate" placeholder="License Plate" value={(editingBus || newBus).licensePlate} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <input type="text" name="make" placeholder="Make" value={(editingBus || newBus).make} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <input type="text" name="model" placeholder="Model" value={(editingBus || newBus).model} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <input type="number" name="year" placeholder="Year" value={(editingBus || newBus).year} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <input type="number" name="capacity" placeholder="Capacity" value={(editingBus || newBus).capacity} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <div className="md:col-span-2"><hr/></div>
              <input type="text" name="driverName" placeholder="Driver Name" value={(editingBus || newBus).driver.name} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <input type="tel" name="driverMobile" placeholder="Driver Mobile" value={(editingBus || newBus).driver.mobileNumber} onChange={handleBusInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
              <div className="md:col-span-2">
                <select name="status" value={(editingBus || newBus).status} onChange={handleBusInputChange} className="w-full p-2 border border-gray-300 rounded focus:ring-accent focus:border-accent bg-white">
                  <option>Active</option><option>Maintenance</option><option>Inactive</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4"><Button type="button" variant="secondary" onClick={closeBusModal}>Cancel</Button><Button type="submit">{editingBus ? 'Update Bus' : 'Add Bus'}</Button></div>
        </form>
      </Modal>

      <Modal title={editingServiceRecord ? "Edit Service Record" : "Add Service Record"} isOpen={isServiceModalOpen} onClose={closeServiceModal}>
        <form onSubmit={handleServiceSubmit} className="space-y-4">
            <input type="date" name="date" value={(editingServiceRecord || newServiceRecord).date} onChange={handleServiceInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
            <input type="text" name="serviceType" placeholder="Service Type" value={(editingServiceRecord || newServiceRecord).serviceType} onChange={handleServiceInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" />
            <textarea name="details" placeholder="Details/Notes" value={(editingServiceRecord || newServiceRecord).details} onChange={handleServiceInputChange} rows={3} className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent"></textarea>
            <input type="number" name="cost" placeholder="Cost (₹)" value={(editingServiceRecord || newServiceRecord).cost} onChange={handleServiceInputChange} required className="w-full p-2 border border-gray-300 rounded bg-white focus:ring-accent focus:border-accent" step="0.01" min="0" />
            <input type="file" name="invoice" onChange={handleFileChange} accept="image/*,.pdf" className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
            <div className="flex justify-end gap-2 pt-4"><Button type="button" variant="secondary" onClick={closeServiceModal}>Cancel</Button><Button type="submit">Save Record</Button></div>
        </form>
      </Modal>
    </>
  );
};

export default Buses;
