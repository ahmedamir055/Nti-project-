import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

export interface Appointment {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  service: string;
  doctor: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  notes?: string;
  createdAt: string;
}

export interface AdminStats {
  totalToday: number;
  pendingCount: number;
  totalPatients: number;
  completedToday: number;
}

const STORAGE_KEY = 'hassan_derma_appointments_v1';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiBase = 'http://localhost:3000/api';

  private defaultAppointments: Appointment[] = [
    {
      id: 'APT-1001',
      fullName: 'Nour El-Din Mansour',
      phone: '+20 100 123 4567',
      email: 'nour.mansour@gmail.com',
      date: new Date().toISOString().split('T')[0],
      time: '4:00 PM',
      service: 'General Dermatology Consultation',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Confirmed',
      notes: 'Persistent skin rash on cheeks for 2 weeks.',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      id: 'APT-1002',
      fullName: 'Mariam Sherif',
      phone: '+20 111 889 4432',
      email: 'mariam.sherif@yahoo.com',
      date: new Date().toISOString().split('T')[0],
      time: '4:30 PM',
      service: 'Acne Scar Laser Therapy',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Completed',
      notes: 'Session 3 of Fractional CO2 laser.',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
    },
    {
      id: 'APT-1003',
      fullName: 'Karim Abdel-Aziz',
      phone: '+20 122 345 6789',
      email: 'karim.aziz@outlook.com',
      date: new Date().toISOString().split('T')[0],
      time: '5:30 PM',
      service: 'Hair Loss & PRP Therapy',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Pending',
      notes: 'Scalp evaluation and second PRP injection.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'APT-1004',
      fullName: 'Yasmine Fahmy',
      phone: '+20 109 776 5432',
      email: 'yasmine.f@gmail.com',
      date: new Date().toISOString().split('T')[0],
      time: '6:00 PM',
      service: 'Hydrafacial & Deep Skin Cleansing',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Confirmed',
      notes: 'Pre-wedding facial glow treatment.',
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
    },
    {
      id: 'APT-1005',
      fullName: 'Tarek Mahmoud',
      phone: '+20 106 554 3210',
      email: 'tarek.m@gmail.com',
      date: new Date().toISOString().split('T')[0],
      time: '7:00 PM',
      service: 'Eczema & Psoriasis Follow-up',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Pending',
      notes: 'Follow-up on topical prescription response.',
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
    },
    {
      id: 'APT-1006',
      fullName: 'Farida Hegazy',
      phone: '+20 115 998 1234',
      email: 'farida.hegazy@hotmail.com',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '5:00 PM',
      service: 'Botox & Anti-Aging Consultation',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Confirmed',
      notes: 'Forehead lines and crow’s feet assessment.',
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
    }
  ];

  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  public appointments$: Observable<Appointment[]> = this.appointmentsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.loadAppointments();
    this.fetchFromBackend();
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  // Fetch live appointments from Express / SQL Server backend
  async fetchFromBackend(): Promise<void> {
    try {
      const token = this.authService.getToken();
      if (!token) return;

      const res: any = await firstValueFrom(
        this.http.get(`${this.apiBase}/doctor/bookings`, { headers: this.getAuthHeaders() })
      );

      if (res && res.success && Array.isArray(res.bookings)) {
        const backendList: Appointment[] = res.bookings.map((b: any) => ({
          id: b.id ? `APT-${b.id}` : b._id,
          fullName: b.fullName,
          phone: b.phone,
          email: b.patient?.email || 'patient@example.com',
          date: b.appointmentDate,
          time: this.formatTimeSlot(b.startTime),
          service: 'General Dermatology Consultation',
          doctor: 'Dr. Ahmed Hassan',
          status: this.capitalize(b.status) as any,
          notes: b.notes || '',
          createdAt: b.createdAt || new Date().toISOString()
        }));

        if (backendList.length > 0) {
          // Merge with any local demo appointments if needed
          const merged = [...backendList, ...this.defaultAppointments.filter(d => !backendList.some(b => b.phone === d.phone))];
          this.appointmentsSubject.next(merged);
          this.saveToStorage(merged);
        }
      }
    } catch (err) {
      console.info('Using offline/local appointments store:', err);
    }
  }

  private loadAppointments(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.appointmentsSubject.next(parsed);
          return;
        }
      }
    } catch (err) {
      console.warn('Could not read appointments from localStorage:', err);
    }
    this.appointmentsSubject.next(this.defaultAppointments);
    this.saveToStorage(this.defaultAppointments);
  }

  private saveToStorage(items: Appointment[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.warn('Could not save appointments to localStorage:', err);
    }
  }

  getAppointments(): Appointment[] {
    return this.appointmentsSubject.getValue();
  }

  async addAppointment(data: {
    fullName: string;
    phone: string;
    email?: string;
    date: string;
    time: string;
    service?: string;
    notes?: string;
    status?: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  }): Promise<Appointment> {
    const current = this.appointmentsSubject.getValue();
    const newId = `APT-${1000 + current.length + 1}`;
    const newAppointment: Appointment = {
      id: newId,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email || 'patient@example.com',
      date: data.date,
      time: data.time,
      service: data.service || 'General Dermatology Consultation',
      doctor: 'Dr. Ahmed Hassan',
      status: data.status || 'Pending',
      notes: data.notes || '',
      createdAt: new Date().toISOString()
    };

    const updated = [newAppointment, ...current];
    this.appointmentsSubject.next(updated);
    this.saveToStorage(updated);

    // Try posting to backend API if token available
    try {
      const token = this.authService.getToken();
      if (token) {
        await firstValueFrom(
          this.http.post(
            `${this.apiBase}/bookings`,
            {
              fullName: data.fullName,
              phone: data.phone,
              appointmentDate: data.date,
              startTime: this.unformatTimeSlot(data.time),
              notes: data.notes || ''
            },
            { headers: this.getAuthHeaders() }
          )
        );
      }
    } catch (e) {
      console.info('Backend booking sync notice (saved locally):', e);
    }

    return newAppointment;
  }

  async updateStatus(id: string, status: Appointment['status']): Promise<void> {
    const current = this.appointmentsSubject.getValue();
    const updated = current.map(item => item.id === id ? { ...item, status } : item);
    this.appointmentsSubject.next(updated);
    this.saveToStorage(updated);

    // Sync status change to backend if numeric ID
    const rawId = id.replace('APT-', '');
    if (!isNaN(Number(rawId))) {
      try {
        await firstValueFrom(
          this.http.put(
            `${this.apiBase}/doctor/bookings/${rawId}`,
            { status: status.toLowerCase() },
            { headers: this.getAuthHeaders() }
          )
        );
      } catch (err) {
        console.info('Backend status sync note:', err);
      }
    }
  }

  async deleteAppointment(id: string): Promise<void> {
    const current = this.appointmentsSubject.getValue();
    const updated = current.filter(item => item.id !== id);
    this.appointmentsSubject.next(updated);
    this.saveToStorage(updated);

    const rawId = id.replace('APT-', '');
    if (!isNaN(Number(rawId))) {
      try {
        await firstValueFrom(
          this.http.delete(`${this.apiBase}/doctor/bookings/${rawId}`, {
            headers: this.getAuthHeaders()
          })
        );
      } catch (err) {
        console.info('Backend delete sync note:', err);
      }
    }
  }

  resetToDefaults(): void {
    this.appointmentsSubject.next(this.defaultAppointments);
    this.saveToStorage(this.defaultAppointments);
  }

  getStats(): AdminStats {
    const items = this.appointmentsSubject.getValue();
    const todayStr = new Date().toISOString().split('T')[0];
    
    const todayItems = items.filter(a => a.date === todayStr);
    const pendingCount = items.filter(a => a.status === 'Pending').length;
    const completedToday = todayItems.filter(a => a.status === 'Completed').length;
    
    // Count unique patients across appointments and registered users
    const uniquePhones = new Set(items.map(a => a.phone.trim().toLowerCase()));
    try {
      const regData = localStorage.getItem('hassan_derma_registered_users');
      if (regData) {
        const users = JSON.parse(regData);
        if (Array.isArray(users)) {
          users.filter(u => u.role !== 'doctor').forEach(u => {
            if (u.phone) uniquePhones.add(u.phone.trim().toLowerCase());
            else if (u.email) uniquePhones.add(u.email.trim().toLowerCase());
          });
        }
      }
    } catch {}

    return {
      totalToday: todayItems.length,
      pendingCount,
      totalPatients: uniquePhones.size || items.length,
      completedToday
    };
  }

  private capitalize(str: string): string {
    if (!str) return 'Pending';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  private formatTimeSlot(timeStr: string): string {
    if (!timeStr) return '4:00 PM';
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${String(m || 0).padStart(2, '0')} ${period}`;
  }

  private unformatTimeSlot(time12: string): string {
    if (!time12) return '16:00';
    if (/^\d{1,2}:\d{2}$/.test(time12)) return time12;
    const parts = time12.trim().split(' ');
    const time = parts[0];
    const period = parts[1] || 'PM';
    let [h, m] = time.split(':').map(Number);
    if (period.toUpperCase() === 'PM' && h < 12) h += 12;
    if (period.toUpperCase() === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
}
