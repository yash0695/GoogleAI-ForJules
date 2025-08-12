import React, { useState } from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { RouteInfo, User } from '../../types';
import { useApi } from '../../contexts/ApiContext';

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  route: RouteInfo;
  user: User;
}

const ApplicationModal: React.FC<ApplicationModalProps> = ({ isOpen, onClose, onSuccess, route, user }) => {
  const api = useApi();
  const [formData, setFormData] = useState({
    studentUin: '',
    contactNumber: '',
    pickupStop: route.stops[0]?.name || '',
    dropoffStop: route.stops[route.stops.length - 1]?.name || ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!formData.studentUin || !formData.contactNumber || !formData.pickupStop || !formData.dropoffStop) {
        setError('All fields are required.');
        return;
    }
    if (formData.pickupStop === formData.dropoffStop) {
        setError('Pickup and drop-off stops cannot be the same.');
        return;
    }

    setIsLoading(true);
    try {
        await api.submitApplication({
            studentId: user.id,
            studentName: user.name,
            routeId: route.id,
            routeName: route.name,
            campusId: route.campusId,
            ...formData,
        });
        onSuccess();
    } catch (err) {
        console.error("Application submission failed", err);
        setError("Failed to submit application. Please try again.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Apply for: ${route.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-text-secondary">Full Name</label>
            <input 
                type="text" 
                value={user.name} 
                disabled 
                className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 mt-1" 
            />
        </div>
        <div>
            <label htmlFor="studentUin" className="block text-sm font-medium text-text-secondary">Student ID</label>
            <input 
                id="studentUin"
                name="studentUin" 
                type="text" 
                value={formData.studentUin}
                onChange={handleChange}
                required 
                placeholder="e.g., 21CS001"
                className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent mt-1" 
            />
        </div>
        <div>
            <label htmlFor="contactNumber" className="block text-sm font-medium text-text-secondary">Contact Number</label>
            <input 
                id="contactNumber"
                name="contactNumber" 
                type="tel"
                value={formData.contactNumber}
                onChange={handleChange}
                required
                placeholder="Your phone number"
                className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent mt-1" 
            />
        </div>
         <div>
            <label htmlFor="pickupStop" className="block text-sm font-medium text-text-secondary">Preferred Pickup Stop</label>
            <select
                id="pickupStop"
                name="pickupStop"
                value={formData.pickupStop}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent mt-1"
            >
                {route.stops.map(stop => (
                    <option key={`pickup-${stop.name}`} value={stop.name}>
                        {stop.name} ({stop.time})
                    </option>
                ))}
            </select>
        </div>
        <div>
            <label htmlFor="dropoffStop" className="block text-sm font-medium text-text-secondary">Preferred Drop-off Stop</label>
            <select
                id="dropoffStop"
                name="dropoffStop"
                value={formData.dropoffStop}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent mt-1"
            >
                {route.stops.map(stop => (
                    <option key={`dropoff-${stop.name}`} value={stop.name}>
                        {stop.name} ({stop.time})
                    </option>
                ))}
            </select>
        </div>

        {error && <p className="text-sm text-center text-error bg-red-50 p-2 rounded-md">{error}</p>}
        
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} disabled={isLoading}>
            Submit Application
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ApplicationModal;