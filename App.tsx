
import React, { useState, useEffect, useCallback } from 'react';
import { PROFESSIONALS, RESOURCES, generateMockAppointments } from './constants';
import { Appointment, DailyAnalysis } from './types';
import Clock from './components/Clock';
import ResourceColumn from './components/ResourceColumn';
import { analyzeDailySchedule } from './services/geminiService';
import { initGoogleAuth, signIn, fetchAllCalendarData, getCurrentOrigin } from './services/googleCalendarService';

const App: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [analysis, setAnalysis] = useState<DailyAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [showDiagnostic, setShowDiagnostic] = useState(false);
  
  const currentOrigin = getCurrentOrigin();

  const loadData = useCallback(async () => {
    const token = localStorage.getItem('gcal_token_440');
    if (!token && !isAuthenticated) return;

    setIsSyncing(true);
    try {
      const realData = await fetchAllCalendarData();
      if (realData.length > 0) {
        setAppointments(realData);
        setIsAuthenticated(true);
      } else if (token && realData.length === 0) {
        setIsAuthenticated(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLastSync(new Date());
      setIsSyncing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const init = async () => {
      await initGoogleAuth();
      if (localStorage.getItem('gcal_token_440')) {
        setIsAuthenticated(true);
        loadData();
      } else {
        setAppointments(generateMockAppointments());
      }
    };
    init();
    const timer = setInterval(() => setCurrentTime(new Date()), 10000);
    const syncTimer = setInterval(loadData, 300000);
    return () => { clearInterval(timer); clearInterval(syncTimer); };
  }, [loadData]);

  const handleConnect = async () => {
    try {
      await signIn();
    } catch (e) { 
      console.error(e);
      setShowDiagnostic(true);
    }
  };

  const runAnalysis = useCallback(async () => {
    if (appointments.length === 0) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeDailySchedule(appointments, PROFESSIONALS, RESOURCES);
      setAnalysis(result);
    } catch (e) { console.error(e); } finally { setIsAnalyzing(false); }
  }, [appointments]);

  useEffect(() => { if (appointments.length > 0) runAnalysis(); }, [appointments, runAnalysis]);

  const activeServices = appointments.filter(a => {
    const now = currentTime.getTime();
    return new Date(a.startTime).getTime() <= now && new Date(a.endTime).getTime() >= now;
  }).length;
  
  const occupancy = Math.round((activeServices / RESOURCES.length) * 100);

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#020617] text-slate-200 overflow-hidden">
      
      {/* PANEL DE DIAGNÓSTICO PARA ERROR 400 */}
      {!isAuthenticated && (
        <div className="bg-rose-600/10 border-b border-rose-500/30 px-10 py-3 flex items-center justify-between animate-in fade-in slide-in-from-top duration-500">
           <div className="flex items-center gap-4">
              <span className="text-xl">🛠️</span>
              <div>
                <p className="text-xs font-black text-rose-400 uppercase tracking-widest">Diagnóstico de Conexión (Error 400)</p>
                <p className="text-[11px] text-slate-400">Si Google bloquea el acceso, asegúrate de añadir esta URL en "Orígenes autorizados": <code className="bg-slate-900 px-2 py-0.5 rounded text-blue-400 font-mono font-bold select-all ml-1">{currentOrigin}</code></p>
              </div>
           </div>
           <button onClick={() => setShowDiagnostic(!showDiagnostic)} className="text-[10px] font-bold text-slate-500 hover:text-white uppercase tracking-tighter">
             {showDiagnostic ? 'Ocultar Ayuda' : '¿Cómo solucionar el error?'}
           </button>
        </div>
      )}

      {showDiagnostic && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
           <div className="bg-slate-900 border border-slate-700 p-10 rounded-3xl max-w-xl w-full shadow-2xl space-y-6">
              <h2 className="text-2xl font-black text-white italic">Solucionar "Access Blocked"</h2>
              <div className="space-y-4 text-sm text-slate-300">
                 <p><strong className="text-blue-400">Paso 1:</strong> Ve a Google Cloud Console > Credenciales > Tu ID de Cliente OAuth.</p>
                 <p><strong className="text-blue-400">Paso 2:</strong> En "Orígenes de JavaScript autorizados", añade exactamente: <br/> <code className="text-emerald-400 font-mono block mt-2 p-2 bg-black rounded">{currentOrigin}</code></p>
                 <p><strong className="text-blue-400">Paso 3:</strong> En "Pantalla de Consentimiento", añade a <code className="text-white">drgio@440clinic.com</code> como <strong>"Usuario de prueba"</strong>.</p>
                 <p><strong className="text-blue-400">Paso 4:</strong> Espera 2 minutos y vuelve a intentar el botón azul.</p>
              </div>
              <button onClick={() => setShowDiagnostic(false)} className="w-full bg-slate-800 hover:bg-slate-700 py-3 rounded-xl font-bold uppercase tracking-widest transition-colors">Entendido, cerrar</button>
           </div>
        </div>
      )}

      {/* Header */}
      <header className="h-24 bg-slate-900/95 backdrop-blur-2xl border-b border-slate-800/60 flex items-center justify-between px-10 shrink-0 z-30 shadow-2xl">
        <div className="flex items-center gap-8">
          <div className="bg-white p-2.5 rounded-xl shadow-xl transform -rotate-1 group hover:rotate-0 transition-transform cursor-pointer">
             <div className="text-slate-950 font-black text-2xl tracking-tighter italic">440CLINIC</div>
          </div>
          <div className="h-12 w-px bg-slate-800"></div>
          <div>
            <h1 className="text-xl font-black text-white uppercase tracking-[0.2em] mb-1">Monitor Operativo</h1>
            <div className="flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full ${isSyncing ? 'bg-amber-500 animate-pulse' : isAuthenticated ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-rose-500'}`}></div>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                {isSyncing ? 'Sincronizando...' : isAuthenticated ? `SISTEMA ONLINE • ${lastSync.toLocaleTimeString()}` : 'MODO LOCAL / DEMO'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-10">
           {!isAuthenticated ? (
             <button onClick={handleConnect} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all shadow-lg shadow-blue-900/40 active:scale-95 border border-blue-400/20 flex items-center gap-3 group">
               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/></svg>
               Sincronizar Google
             </button>
           ) : (
             <div className="flex items-center gap-4">
                <button onClick={loadData} className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-colors group border border-slate-700/50">
                  <svg className={`w-5 h-5 text-slate-400 group-hover:text-blue-400 ${isSyncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
             </div>
           )}
           <Clock />
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r border-slate-800/50 bg-slate-950/80 p-8 flex flex-col gap-10 overflow-y-auto shrink-0 z-20 shadow-2xl relative">
          
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[11px] font-black text-blue-400 uppercase tracking-[0.3em]">IA OPERATIVA</h2>
            </div>
            {isAnalyzing ? (
              <div className="h-32 bg-slate-900/60 animate-pulse rounded-2xl border border-slate-800"></div>
            ) : analysis ? (
              <div className="bg-gradient-to-br from-slate-900/80 to-slate-950 border border-slate-800/80 p-6 rounded-2xl">
                <p className="text-[14px] text-slate-100 leading-relaxed font-bold italic">"{analysis.summary}"</p>
              </div>
            ) : (
              <div className="bg-slate-900/30 p-8 rounded-2xl border border-dashed border-slate-800 text-[11px] text-slate-500 text-center">
                Esperando datos de Google...
              </div>
            )}
          </section>

          <section className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/60">
                <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Ocupación</p>
                <p className="text-2xl font-black text-white">{occupancy}%</p>
             </div>
             <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/60">
                <p className="text-[9px] font-black text-slate-500 uppercase mb-1">En Curso</p>
                <p className="text-2xl font-black text-blue-400">{activeServices}</p>
             </div>
          </section>

          {analysis && (
            <section className="flex-1 space-y-10">
              <div>
                <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-5">ESTRATEGIA</h2>
                <div className="space-y-4">
                  {analysis.optimizations.map((opt, i) => (
                    <div key={i} className="flex gap-4 bg-slate-900/20 p-5 rounded-2xl text-[11px] text-slate-300 border border-slate-800/40">
                      <span className="text-blue-500 font-black">0{i+1}</span>
                      <span className="font-bold">{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <div className="mt-auto pt-6 border-t border-slate-800/60">
             <div className="text-[9px] text-slate-600 uppercase font-black tracking-[0.4em]">440CLINIC OS v2.2</div>
          </div>
        </aside>

        {/* Schedule Grid */}
        <section className="flex-1 flex overflow-x-auto bg-[#020617] scroll-smooth p-4 gap-4">
          {RESOURCES.map((resource) => (
            <ResourceColumn 
              key={resource.id} 
              resource={resource} 
              appointments={appointments.filter(a => a.resourceId === resource.id)}
              currentTime={currentTime}
            />
          ))}
        </section>
      </main>

      {/* Footer */}
      <footer className="h-14 bg-slate-950 border-t border-slate-800/80 px-10 flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-slate-500 shrink-0 z-30">
        <div>CONECTIVIDAD: {isAuthenticated ? 'GOOGLE CLOUD ACTIVE' : 'MODO LOCAL'}</div>
        <div className="font-black text-slate-400 italic tracking-[0.1em] opacity-50">DASHBOARD DE ALTO RENDIMIENTO - 440CLINIC</div>
      </footer>
    </div>
  );
};

export default App;
