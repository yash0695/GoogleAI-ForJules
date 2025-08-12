
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Bus, MapPinned, Settings, Building2, Ticket, ClipboardList } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useApi } from '../contexts/ApiContext';

const adminNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/buses', icon: Bus, label: 'Buses' },
  { to: '/routes', icon: MapPinned, label: 'Routes' },
  { to: '/campuses', icon: Building2, label: 'Campuses' },
  { to: '/applications', icon: ClipboardList, label: 'Applications' },
];

const studentNavItems = [
  { to: '/student/dashboard', icon: Ticket, label: 'Available Routes' },
];

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const api = useApi();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    // Fetch pending applications count only for admins
    if (user?.role === 'admin') {
      const fetchPendingCount = async () => {
        try {
          const apps = await api.getApplications();
          const count = apps.filter(app => app.status === 'pending').length;
          setPendingCount(count);
        } catch (error) {
          console.error("Could not fetch pending applications count", error);
        }
      };
      fetchPendingCount();
    }
  }, [user, api]);

  const baseLinkClasses = "flex items-center justify-between px-4 py-3 text-sidebar-text hover:bg-sidebar-hover-background transition-colors duration-200 rounded-md";
  const activeLinkClasses = "bg-sidebar-hover-background text-sidebar-active-text";

  const navItems = user?.role === 'admin' ? adminNavItems : studentNavItems;

  return (
    <aside className="w-60 bg-sidebar-background text-sidebar-text p-4 flex flex-col">
      <div className="flex items-center gap-3 mb-8 px-2">
        <img src="https://cybervidya.s3.ap-south-1.amazonaws.com/DEMO/instance-logo.png" alt="Cyber Vidya Logo" className="w-12 h-12" />
        <h1 className="text-xl font-bold text-white">College Transport</h1>
      </div>
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) => `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`}
          >
            <div className="flex items-center">
              <item.icon className="mr-3" size={20} />
              <span className="font-medium">{item.label}</span>
            </div>
            {item.label === 'Applications' && pendingCount > 0 && (
              <span className="bg-accent text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      
      <div className="mt-auto">
        {user?.role === 'admin' && (
          <nav className="flex flex-col gap-2 border-t border-sidebar-hover-background pt-4">
           <NavLink
            to="/settings"
            end
            className={({ isActive }) => `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`}
          >
            <div className="flex items-center">
              <Settings className="mr-3" size={20} />
              <span className="font-medium">Settings</span>
            </div>
          </NavLink>
        </nav>
        )}
        <div className="pt-4 text-center text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} Transport Mgmt.</p>
          <p>Powered by AI</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
