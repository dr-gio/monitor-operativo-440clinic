
import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  };

  return (
    <div className="flex flex-col items-end">
      <div className="digital-clock text-5xl font-bold tracking-tighter text-blue-400">
        {formatTime(time)}
      </div>
      <div className="text-sm uppercase tracking-widest text-slate-400 font-semibold mt-1">
        {formatDate(time)}
      </div>
    </div>
  );
};

export default Clock;
