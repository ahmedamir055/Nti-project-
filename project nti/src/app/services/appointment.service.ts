import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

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
    },
    {
      id: 'APT-1007',
      fullName: 'Omar Khaled',
      phone: '+20 102 334 5566',
      email: 'omar.k@gmail.com',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '6:30 PM',
      service: 'Skin Pigmentation & Peeling',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Pending',
      notes: 'Post-inflammatory hyperpigmentation on neck.',
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: 'APT-1008',
      fullName: 'Salma Mostafa',
      phone: '+20 120 776 1122',
      email: 'salma.m@gmail.com',
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      time: '5:00 PM',
      service: 'Chemical Peeling (TCA 15%)',
      doctor: 'Dr. Ahmed Hassan',
      status: 'Completed',
      notes: 'Mild peeling completed successfully. Sunscreen advised.',
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
    }
  ];

  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  public appointments$: Observable<Appointment[]> = this.appointmentsSubject.asObservable();

  constructor() {
    this.loadAppointments();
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
    // Fallback to default mock dataset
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

  addAppointment(data: {
    fullName: string;
    phone: string;
    email?: string;
    date: string;
    time: string;
    service?: string;
    notes?: string;
    status?: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  }): Appointment {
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
    return newAppointment;
  }

  updateStatus(id: string, status: Appointment['status']): void {
    const current = this.appointmentsSubject.getValue();
    const updated = current.map(item => item.id === id ? { ...item, status } : item);
    this.appointmentsSubject.next(updated);
    this.saveToStorage(updated);
  }

  updateAppointment(id: string, changes: Partial<Appointment>): void {
    const current = this.appointmentsSubject.getValue();
    const updated = current.map(item => item.id === id ? { ...item, ...changes } : item);
    this.appointmentsSubject.next(updated);
    this.saveToStorage(updated);
  }

  deleteAppointment(id: string): void {
    const current = this.appointmentsSubject.getValue();
    const updated = current.filter(item => item.id !== id);
    this.appointmentsSubject.next(updated);
    this.saveToStorage(updated);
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
    const uniquePatients = new Set(items.map(a => a.phone)).size;

    return {
      totalToday: todayItems.length,
      pendingCount,
      totalPatients: Math.max(uniquePatients, 1280),
      completedToday
    };
  }
}
