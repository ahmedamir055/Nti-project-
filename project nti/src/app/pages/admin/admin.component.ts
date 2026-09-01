import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AppointmentService, Appointment, AdminStats, ReviewItem } from '../../services/appointment.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit, OnDestroy {
  // Navigation tab state ('dashboard' | 'appointments' | 'patients' | 'reviews' | 'settings')
  activeTab: 'dashboard' | 'appointments' | 'patients' | 'reviews' | 'settings' = 'dashboard';

  // Appointment data
  appointments: Appointment[] = [];
  reviews: ReviewItem[] = [];
  stats: AdminStats = {
    totalToday: 0,
    pendingCount: 0,
    totalPatients: 0,
    completedToday: 0
  };

  private sub = new Subscription();

  // Filters and search
  searchQuery: string = '';
  statusFilter: 'ALL' | 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' = 'ALL';
  dateFilter: 'ALL' | 'TODAY' | 'UPCOMING' | 'PAST' = 'ALL';

  // Today's date string in YYYY-MM-DD
  todayStr: string = new Date().toISOString().split('T')[0];

  // Modals state
  isNewModalOpen = false;
  isDetailModalOpen = false;
  selectedAppointment: Appointment | null = null;
  appointmentForm: FormGroup;
  isSubmitting = false;

  // Mobile sidebar toggle
  isMobileSidebarOpen = false;

  // Toast notification
  toastMessage: string | null = null;
  toastType: 'success' | 'error' | 'info' = 'success';

  // Available clinic services
  readonly clinicServices = [
    'General Dermatology Consultation',
    'Acne & Scar Laser Treatment',
    'Hydrafacial & Deep Skin Cleansing',
    'Hair Loss & PRP Therapy',
    'Botox & Anti-Aging Consultation',
    'Chemical Peeling (TCA 15%)',
    'Eczema & Psoriasis Follow-up',
    'Skin Pigmentation & Whitening'
  ];

  // Available time slots
  readonly timeSlots = [
    '4:00 PM',
    '4:30 PM',
    '5:00 PM',
    '5:30 PM',
    '6:00 PM',
    '6:30 PM',
    '7:00 PM',
    '7:30 PM',
    '8:00 PM',
    '8:30 PM'
  ];

  constructor(
    private appointmentService: AppointmentService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.appointmentForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[(]?[0-9]{3,4}[)]?[-\s.]?[0-9]{3,4}[-\s.]?[0-9]{4,6}$/)]],
      email: ['', [Validators.email]],
      date: [this.todayStr, [Validators.required]],
      time: ['4:30 PM', [Validators.required]],
      service: [this.clinicServices[0], [Validators.required]],
      status: ['Confirmed', [Validators.required]],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.sub.add(
      this.appointmentService.appointments$.subscribe(list => {
        this.appointments = list;
        this.updateStats();
      })
    );

    this.sub.add(
      this.appointmentService.reviews$.subscribe(rList => {
        this.reviews = rList;
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  private updateStats(): void {
    this.stats = this.appointmentService.getStats();
  }

  // Average review rating
  get averageRating(): string {
    if (this.reviews.length === 0) return '5.0';
    const sum = this.reviews.reduce((acc, r) => acc + (r.rating || 5), 0);
    return (sum / this.reviews.length).toFixed(1);
  }

  // Switch active tab
  setActiveTab(tab: 'dashboard' | 'appointments' | 'patients' | 'reviews' | 'settings'): void {
    this.activeTab = tab;
    this.isMobileSidebarOpen = false;
  }

  // Filtered appointments list
  get filteredAppointments(): Appointment[] {
    return this.appointments.filter(item => {
      // 1. Status Filter
      if (this.statusFilter !== 'ALL' && item.status !== this.statusFilter) {
        return false;
      }

      // 2. Date Filter
      if (this.dateFilter === 'TODAY' && item.date !== this.todayStr) {
        return false;
      }
      if (this.dateFilter === 'UPCOMING' && item.date < this.todayStr) {
        return false;
      }
      if (this.dateFilter === 'PAST' && item.date >= this.todayStr) {
        return false;
      }

      // 3. Search Query
      if (this.searchQuery.trim()) {
        const query = this.searchQuery.toLowerCase();
        const matchesName = item.fullName.toLowerCase().includes(query);
        const matchesPhone = item.phone.toLowerCase().includes(query);
        const matchesService = item.service.toLowerCase().includes(query);
        const matchesId = item.id.toLowerCase().includes(query);
        return matchesName || matchesPhone || matchesService || matchesId;
      }

      return true;
    });
  }

  // Appointments scheduled for today
  get todayAppointments(): Appointment[] {
    return this.appointments
      .filter(item => item.date === this.todayStr)
      .sort((a, b) => a.time.localeCompare(b.time));
  }

  // Patient history modal state
  isPatientHistoryModalOpen = false;
  selectedPatient: {
    name: string;
    phone: string;
    email?: string;
    visits: number;
    lastDate: string;
    latestService: string;
    appointments: Appointment[];
  } | null = null;

  // Unique registered and booked patients directory
  get patientsList(): {
    name: string;
    phone: string;
    email?: string;
    visits: number;
    lastDate: string;
    latestService: string;
    appointments: Appointment[];
  }[] {
    const map = new Map<string, {
      name: string;
      phone: string;
      email?: string;
      visits: number;
      lastDate: string;
      latestService: string;
      appointments: Appointment[];
    }>();

    // 1. Collect all patients who have appointment bookings
    for (const appt of this.appointments) {
      const key = (appt.phone || appt.email || appt.fullName).trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: appt.fullName,
          phone: appt.phone,
          email: appt.email,
          visits: 1,
          lastDate: appt.date,
          latestService: appt.service,
          appointments: [appt]
        });
      } else {
        const entry = map.get(key)!;
        entry.visits += 1;
        entry.appointments.push(appt);
        if (appt.date > entry.lastDate) {
          entry.lastDate = appt.date;
          entry.latestService = appt.service;
        }
      }
    }

    // 2. Also merge registered patients from system accounts
    try {
      const regData = localStorage.getItem('hassan_derma_registered_users');
      if (regData) {
        const registeredUsers: any[] = JSON.parse(regData);
        if (Array.isArray(registeredUsers)) {
          registeredUsers.filter(u => u.role !== 'doctor').forEach(user => {
            const key = (user.phone || user.email || user.name || '').trim().toLowerCase();
            if (key && !map.has(key)) {
              map.set(key, {
                name: user.name,
                phone: user.phone || '—',
                email: user.email,
                visits: 0,
                lastDate: 'No visits yet',
                latestService: 'Registered Account',
                appointments: []
              });
            } else if (key && map.has(key)) {
              const existing = map.get(key)!;
              if (!existing.email && user.email) existing.email = user.email;
              if (existing.phone === '—' && user.phone) existing.phone = user.phone;
            }
          });
        }
      }
    } catch {}

    const list = Array.from(map.values());
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      return list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        (p.email && p.email.toLowerCase().includes(q))
      );
    }
    return list;
  }

  // Open Patient History Modal
  openPatientHistory(patient: any): void {
    this.selectedPatient = patient;
    this.isPatientHistoryModalOpen = true;
  }

  closePatientHistory(): void {
    this.isPatientHistoryModalOpen = false;
    this.selectedPatient = null;
  }

  // Change appointment status
  changeStatus(appointment: Appointment, newStatus: Appointment['status'], event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.appointmentService.updateStatus(appointment.id, newStatus);
    this.showToast(`Appointment #${appointment.id} updated to "${newStatus}"`, 'success');
  }

  // Quick confirm
  confirmAppointment(appointment: Appointment, event?: Event): void {
    if (event) event.stopPropagation();
    this.changeStatus(appointment, 'Confirmed');
  }

  // Quick complete
  completeAppointment(appointment: Appointment, event?: Event): void {
    if (event) event.stopPropagation();
    this.changeStatus(appointment, 'Completed');
  }

  // Delete appointment
  deleteAppointment(appointment: Appointment, event?: Event): void {
    if (event) event.stopPropagation();
    if (confirm(`Are you sure you want to delete appointment for ${appointment.fullName}?`)) {
      this.appointmentService.deleteAppointment(appointment.id);
      this.showToast(`Appointment #${appointment.id} deleted successfully.`, 'info');
      if (this.selectedAppointment?.id === appointment.id) {
        this.closeDetailModal();
      }
    }
  }

  // Open Add Appointment Modal
  openNewModal(): void {
    this.appointmentForm.reset({
      fullName: '',
      phone: '',
      email: '',
      date: this.todayStr,
      time: '4:30 PM',
      service: this.clinicServices[0],
      status: 'Confirmed',
      notes: ''
    });
    this.isNewModalOpen = true;
  }

  closeNewModal(): void {
    this.isNewModalOpen = false;
  }

  // Submit New Appointment
  submitNewAppointment(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formVal = this.appointmentForm.value;

    setTimeout(() => {
      this.appointmentService.addAppointment({
        fullName: formVal.fullName,
        phone: formVal.phone,
        email: formVal.email,
        date: formVal.date,
        time: formVal.time,
        service: formVal.service,
        status: formVal.status,
        notes: formVal.notes
      });

      this.isSubmitting = false;
      this.isNewModalOpen = false;
      this.showToast(`New appointment booked for ${formVal.fullName}!`, 'success');
    }, 400);
  }

  // Open Appointment Detail Modal
  openDetailModal(appointment: Appointment): void {
    this.selectedAppointment = appointment;
    this.isDetailModalOpen = true;
  }

  closeDetailModal(): void {
    this.isDetailModalOpen = false;
    this.selectedAppointment = null;
  }

  // Reset demo dataset
  resetSampleData(): void {
    if (confirm('Reset appointments list to clinic sample records?')) {
      this.appointmentService.resetToDefaults();
      this.showToast('Clinic appointments reset to default sample data.', 'info');
    }
  }

  // Admin Logout
  handleLogout(): void {
    this.authService.logout();
    this.showToast('Logging out of Admin Portal...', 'info');
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 800);
  }

  // Mobile sidebar toggle
  toggleMobileSidebar(): void {
    this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
  }

  // Toast notification helper
  private showToast(message: string, type: 'success' | 'error' | 'info' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => {
      this.toastMessage = null;
    }, 3500);
  }

  // Helper getters for form validation
  get fullNameCtrl() {
    return this.appointmentForm.get('fullName');
  }

  get phoneCtrl() {
    return this.appointmentForm.get('phone');
  }
}
