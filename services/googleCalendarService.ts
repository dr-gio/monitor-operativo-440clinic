
import { Appointment } from "../types";
import { PROFESSIONALS, RESOURCES } from "../constants";

/**
 * -------------------------------------------------------------------------
 * CONFIGURACIÓN DE GOOGLE CLOUD - 440CLINIC
 * -------------------------------------------------------------------------
 */
const CLIENT_ID = "1017360809345-04i987jtvfia1sos402tst4ivhu65str.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/calendar.readonly";

// Marca para que la UI sepa si el usuario ya configuró el ID
(window as any).CLIENT_ID_PENDING = CLIENT_ID.startsWith("PON_AQUI");

let tokenClient: any;
let accessToken: string | null = null;

export const getCurrentOrigin = () => {
  return window.location.origin;
};

export const initGoogleAuth = () => {
  return new Promise((resolve) => {
    if (!(window as any).google) return;
    
    if (CLIENT_ID.startsWith("PON_AQUI")) {
      console.log("Monitor 440: Esperando configuración de ID de cliente...");
      resolve(null);
      return;
    }

    try {
      tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: (tokenResponse: any) => {
          if (tokenResponse.error !== undefined) {
            console.error("Error Google Auth:", tokenResponse.error);
            return;
          }
          accessToken = tokenResponse.access_token;
          localStorage.setItem('gcal_token_440', accessToken || '');
          window.location.reload(); 
        },
      });
      
      accessToken = localStorage.getItem('gcal_token_440');
      resolve(accessToken);
    } catch (e) {
      console.error("Error al inicializar el cliente:", e);
      resolve(null);
    }
  });
};

export const signIn = () => {
  if (CLIENT_ID.startsWith("PON_AQUI")) {
    alert("Por favor, primero pega tu 'ID de cliente' en el código.");
    return;
  }
  
  if (!tokenClient) {
    alert("Esperando al sistema de Google... Intenta de nuevo en un segundo.");
    return;
  }
  
  tokenClient.requestAccessToken({ prompt: 'consent' });
};

export const fetchAllCalendarData = async (): Promise<Appointment[]> => {
  if (!accessToken) return [];

  try {
    const calListRes = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    
    if (!calListRes.ok) {
      if (calListRes.status === 401) {
        localStorage.removeItem('gcal_token_440');
        accessToken = null;
      }
      return [];
    }

    const calListData = await calListRes.json();
    
    const resourceCalendars = calListData.items.filter((cal: any) => 
      RESOURCES.some(r => cal.summary.toLowerCase().includes(r.name.toLowerCase())) ||
      /box|sala|camara|laser|fisioterapia/i.test(cal.summary)
    );

    const allAppointments: Appointment[] = [];
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    for (const cal of resourceCalendars) {
      const eventsRes = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?timeMin=${todayStart.toISOString()}&timeMax=${todayEnd.toISOString()}&singleEvents=true&orderBy=startTime`,
        { headers: { 'Authorization': `Bearer ${accessToken}` } }
      );
      const eventsData = await eventsRes.json();

      if (eventsData.items) {
        eventsData.items.forEach((event: any) => {
          const resource = RESOURCES.find(r => 
            cal.summary.toLowerCase().includes(r.name.toLowerCase())
          ) || RESOURCES[0];
          
          const professional = PROFESSIONALS.find(p => 
            event.summary?.toLowerCase().includes(p.name.toLowerCase().split(' ')[0]) ||
            event.description?.toLowerCase().includes(p.name.toLowerCase())
          ) || PROFESSIONALS[0];

          allAppointments.push({
            id: event.id,
            title: event.summary || 'Cita 440CLINIC',
            professionalId: professional.id,
            resourceId: resource.id,
            startTime: event.start.dateTime || event.start.date,
            endTime: event.end.dateTime || event.end.date,
            patientName: (event.summary || 'Paciente').split(/[-|]/)[0].trim(),
            status: 'confirmed'
          });
        });
      }
    }

    return allAppointments;
  } catch (error) {
    console.error("Error sincronizando calendarios:", error);
    return [];
  }
};
