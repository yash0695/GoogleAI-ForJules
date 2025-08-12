
import React from 'react';

interface DashboardCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  colorClass: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ icon, title, value, colorClass }) => {
  return (
    <div className="bg-surface p-6 rounded-lg shadow-md flex items-center">
      <div className={`p-3 rounded-full mr-4 ${colorClass}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-text-secondary font-medium">{title}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
      </div>
    </div>
  );
};

export default DashboardCard;