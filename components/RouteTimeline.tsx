import React from 'react';
import { RouteStop } from '../types';
import { Clock, MessageSquareText } from 'lucide-react';

interface RouteTimelineProps {
  stops: RouteStop[];
}

const RouteTimeline: React.FC<RouteTimelineProps> = ({ stops }) => {
  if (!stops || stops.length === 0) {
    return <p className="text-text-secondary">No stops defined for this route.</p>;
  }

  // A helper to format time from "HH:mm" to a locale-friendly AM/PM format
  const formatTime = (timeStr: string) => {
    if (!timeStr) return 'No time set';
    const [hours, minutes] = timeStr.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  return (
    <div className="space-y-4 -ml-1">
      {stops.map((stop, index) => (
        <div key={index} className="flex items-start">
          <div className="flex flex-col items-center mr-4">
            <div className={`ring-4 ring-surface bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center font-bold z-10`}>
              {index + 1}
            </div>
            {index < stops.length - 1 && (
              <div className="w-0.5 h-16 bg-gray-300"></div>
            )}
          </div>
          <div className="pt-1 flex-grow">
            <p className="font-semibold text-text-primary">{stop.name}</p>
            <div className="flex items-center text-sm text-text-secondary mt-1">
              <Clock size={14} className="mr-2" />
              <span>{formatTime(stop.time)}</span>
            </div>
            {stop.notes && (
              <div className="flex items-start text-sm text-gray-600 mt-2 bg-yellow-50 p-2 rounded-md border border-yellow-200">
                <MessageSquareText size={14} className="mr-2 mt-0.5 text-yellow-600 flex-shrink-0" />
                <p className="flex-1">{stop.notes}</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RouteTimeline;