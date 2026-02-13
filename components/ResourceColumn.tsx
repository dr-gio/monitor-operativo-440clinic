
import React from 'react';
import { Resource, Appointment } from '../types';
import { PROFESSIONALS } from '../constants';

interface ResourceColumnProps {
  resource: Resource;
  appointments: Appointment[];
  currentTime: Date;
}

const ResourceColumn: React.FC<ResourceColumnProps> = ({ resource, appointments, currentTime }) => {
  const isNow = (app: Appointment) => {
    const start = new Date(app.startTime);
    const end = new Date(app.endTime);
    return currentTime >= start && currentTime <= end;
  };

  const isNext = (app: Appointment) => {
    const start = new Date(app.startTime);
    return start > currentTime;
  };

  const currentApp = appointments.find(isNow);
  const nextApps = appointments.filter(isNext).sort((a, b) => 
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return (
    <div className="flex-1 min-w-[320px] flex flex-col h-full border-r border-slate-800/40 bg-slate-900/20 backdrop-blur-sm">
      <div className="p-5 border-b border-slate-800/60 bg-slate-950/40 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-xl font-black text-white tracking-tight truncate">{resource.name}</h3>
          {currentApp && (
             <span className="px-2 py-0.5 rounded text-[9px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">OCUPADO</span>
          )}
        </div>
        <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
          {resource.type === 'room' ? 'Área Clínica' : 'Equipamiento Especializado'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Active Appointment */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Servicio Actual</label>
            {currentApp && <span className="text-[10px] font-bold text-blue-400 animate-pulse">EN VIVO</span>}
          </div>
          {currentApp ? (
            <AppointmentCard appointment={currentApp} isActive={true} currentTime={currentTime} />
          ) : (
            <div className="h-32 border-2 border-dashed border-slate-800/50 rounded-2xl flex flex-col items-center justify-center text-slate-700 bg-slate-900/10">
              <svg className="w-8 h-8 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-bold uppercase tracking-widest">Disponible</span>
            </div>
          )}
        </div>

        {/* Next Appointments */}
        <div className="space-y-3 pt-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Próximos Turnos</label>
          {nextApps.length > 0 ? (
            <div className="space-y-3">
              {nextApps.slice(0, 4).map((app) => (
                <AppointmentCard key={app.id} appointment={app} isActive={false} currentTime={currentTime} />
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-slate-800/30 text-slate-600 text-[11px] font-medium italic text-center">
              No hay más servicios programados
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AppointmentCard: React.FC<{ appointment: Appointment; isActive: boolean; currentTime: Date }> = ({ appointment, isActive, currentTime }) => {
  const prof = PROFESSIONALS.find(p => p.id === appointment.professionalId);
  const start = new Date(appointment.startTime);
  const end = new Date(appointment.endTime);
  
  const startTimeStr = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const endTimeStr = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Calculate progress
  let progress = 0;
  if (isActive) {
    const total = end.getTime() - start.getTime();
    const elapsed = currentTime.getTime() - start.getTime();
    progress = Math.min(100, Math.max(0, (elapsed / total) * 100));
  }

  return (
    <div className={`group p-5 rounded-2xl border transition-all duration-700 relative overflow-hidden ${
      isActive 
        ? 'bg-blue-600/10 border-blue-500/50 shadow-2xl shadow-blue-500/5' 
        : 'bg-slate-800/30 border-slate-800/60 hover:border-slate-700'
    }`}>
      {/* Background Progress bar for active ones */}
      {isActive && (
        <div className="absolute bottom-0 left-0 h-1 bg-blue-500/20 w-full">
          <div 
            className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="flex justify-between items-start mb-3">
        <div className="flex flex-col">
          <span className={`text-[11px] font-black font-mono px-2 py-0.5 rounded-md inline-block mb-1 ${
            isActive ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300'
          }`}>
            {startTimeStr} - {endTimeStr}
          </span>
        </div>
        {isActive && (
          <div className="flex items-center gap-1.5 bg-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-black text-emerald-400">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            ACTIVO
          </div>
        )}
      </div>

      <h4 className="font-black text-xl text-white leading-tight mb-4 tracking-tight group-hover:text-blue-400 transition-colors">
        {appointment.patientName}
      </h4>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white border-2 border-slate-700 shadow-lg" 
            style={{ backgroundColor: prof?.color || '#333' }}
          >
            {prof?.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] text-white font-bold leading-none mb-1">{prof?.name}</span>
            <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{prof?.specialty}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceColumn;
