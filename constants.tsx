
import React from 'react';
import { Professional, Resource, Appointment } from './types';

export const PROFESSIONALS: Professional[] = [
  { id: 'p1', name: 'Dr. Gio 440', specialty: 'Médico Especialista', color: '#3b82f6' },
  { id: 'p2', name: 'Dra. Sharon', specialty: 'Médico Especialista', color: '#60a5fa' },
  { id: 'p3', name: 'Katherine Peralta', specialty: 'Estética', color: '#d946ef' },
  { id: 'p4', name: 'Lia Torres', specialty: 'Estética', color: '#a855f7' },
  { id: 'p5', name: 'Roxana Cherrez', specialty: 'Estética', color: '#ec4899' },
];

export const RESOURCES: Resource[] = [
  { id: 'r1', name: 'Consultorio', type: 'room' },
  { id: 'r2', name: 'Sala de Procedimientos', type: 'room' },
  { id: 'r3', name: 'Cámara Hiperbárica', type: 'equipment' },
  { id: 'r4', name: 'Postoperatorio', type: 'room' },
  { id: 'r5', name: 'Depilación Láser', type: 'equipment' },
  { id: 'r6', name: 'Tensamax', type: 'equipment' },
  { id: 'r7', name: 'Hidrash', type: 'equipment' },
  { id: 'r8', name: 'Retraction', type: 'equipment' },
  { id: 'r9', name: 'Audiovisual', type: 'equipment' },
];

// Generador de datos de prueba actualizado para las nuevas listas
export const generateMockAppointments = (): Appointment[] => {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0);
  
  const appointments: Appointment[] = [];
  
  // Distribuimos algunas citas aleatorias para poblar el monitor
  RESOURCES.forEach((resource, rIdx) => {
    // Solo asignamos citas a algunos recursos para que no se vea saturado
    if (rIdx % 1.5 === 0) {
      const prof = PROFESSIONALS[Math.floor(Math.random() * PROFESSIONALS.length)];
      
      // Cita actual (En curso)
      const startNow = new Date(now.getTime() - 15 * 60000);
      const endNow = new Date(now.getTime() + 30 * 60000);
      
      appointments.push({
        id: `app-now-${resource.id}`,
        title: `Servicio en ${resource.name}`,
        professionalId: prof.id,
        resourceId: resource.id,
        startTime: startNow.toISOString(),
        endTime: endNow.toISOString(),
        patientName: `Paciente ${100 + rIdx}`,
        status: 'confirmed'
      });

      // Próxima cita
      const startNext = new Date(endNow.getTime() + 15 * 60000);
      const endNext = new Date(startNext.getTime() + 45 * 60000);

      appointments.push({
        id: `app-next-${resource.id}`,
        title: `Siguiente Servicio`,
        professionalId: PROFESSIONALS[(PROFESSIONALS.indexOf(prof) + 1) % PROFESSIONALS.length].id,
        resourceId: resource.id,
        startTime: startNext.toISOString(),
        endTime: endNext.toISOString(),
        patientName: `Paciente ${200 + rIdx}`,
        status: 'confirmed'
      });
    }
  });

  return appointments;
};
