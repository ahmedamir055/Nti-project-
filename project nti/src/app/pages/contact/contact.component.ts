import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AppointmentService } from '../../services/appointment.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-contact-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NavbarComponent, FooterComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactBookingComponent implements OnInit, OnDestroy {
  bookingForm: FormGroup;
  isLoading = false;
  isLoadingSlots = false;
  isBookedSuccess = false;
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  minDate: string = new Date().toISOString().split('T')[0];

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

  timeSlots: string[] = [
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

  private sub = new Subscription();

  constructor(
    private fb: FormBuilder,
    public appointmentService: AppointmentService,
    public authService: AuthService
  ) {
    this.bookingForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[(]?[0-9]{3,4}[)]?[-\s.]?[0-9]{3,4}[-\s.]?[0-9]{4,6}$/)]],
      email: ['', [Validators.email]],
      service: ['', [Validators.required]],
      date: [this.minDate, [Validators.required]],
      time: ['', [Validators.required]],
      notes: ['']
    });
  }

  ngOnInit(): void {
    // 1. Auto-fill if user logged in
    const user = this.authService.getCurrentUser();
    if (user) {
      this.bookingForm.patchValue({
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
    }

    // 2. Load slots for initial date
    this.fetchSlotsForDate(this.minDate);

    // 3. Listen to date changes to dynamically fetch available slots
    this.sub.add(
      this.bookingForm.get('date')?.valueChanges.subscribe(newDate => {
        if (newDate) {
          this.fetchSlotsForDate(newDate);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  fetchSlotsForDate(date: string): void {
    this.isLoadingSlots = true;
    this.appointmentService.getAvailableSlots(date).subscribe({
      next: (slots) => {
        this.timeSlots = slots;
        this.isLoadingSlots = false;
        // If current selected time is not in new slots, clear it
        const curTime = this.bookingForm.get('time')?.value;
        if (curTime && !slots.includes(curTime)) {
          this.bookingForm.patchValue({ time: '' });
        }
      },
      error: () => {
        this.timeSlots = this.appointmentService.generateDefaultSlots();
        this.isLoadingSlots = false;
      }
    });
  }

  // Helper getters
  get fullName() {
    return this.bookingForm.get('fullName');
  }

  get phone() {
    return this.bookingForm.get('phone');
  }

  get email() {
    return this.bookingForm.get('email');
  }

  get service() {
    return this.bookingForm.get('service');
  }

  get date() {
    return this.bookingForm.get('date');
  }

  get time() {
    return this.bookingForm.get('time');
  }

  async onSubmit(): Promise<void> {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const val = this.bookingForm.value;

    try {
      await this.appointmentService.addAppointment({
        fullName: val.fullName,
        phone: val.phone,
        email: val.email || (this.authService.getCurrentUser()?.email || ''),
        date: val.date,
        time: val.time,
        notes: val.notes,
        status: 'Pending',
        service: val.service || this.clinicServices[0]
      });

      this.isLoading = false;
      this.isBookedSuccess = true;
      this.showToast('Appointment booked successfully! Our clinic will confirm shortly.', 'success');
    } catch {
      this.isLoading = false;
      this.showToast('Booking submitted locally. We look forward to seeing you!', 'success');
      this.isBookedSuccess = true;
    }
  }

  resetBooking(): void {
    this.isBookedSuccess = false;
    const user = this.authService.getCurrentUser();
    this.bookingForm.reset({
      fullName: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      service: '',
      date: this.minDate,
      time: '',
      notes: ''
    });
    this.fetchSlotsForDate(this.minDate);
  }

  private showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;

    setTimeout(() => {
      this.toastMessage = null;
    }, 4000);
  }
}

export { ContactBookingComponent as ContactComponent };