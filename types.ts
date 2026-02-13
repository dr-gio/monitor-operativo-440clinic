
export interface Professional {
  id: string;
  name: string;
  specialty: string;
  color: string;
}

export interface Resource {
  id: string;
  name: string; // e.g., "Box 1", "Sala Fisioterapia"
  type: 'room' | 'equipment';
}

export interface Appointment {
  id: string;
  title: string;
  professionalId: string;
  resourceId: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  patientName: string;
  status: 'confirmed' | 'in-progress' | 'completed';
}

export interface DailyAnalysis {
  optimizations: string[];
  conflictAlerts: string[];
  summary: string;
}
