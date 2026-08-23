import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
export class ContactBookingComponent implements OnInit {
  bookingForm: FormGroup;
  isLoading = false;
  isBookedSuccess = false;
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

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
    private fb: FormBuilder,
    private appointmentService: AppointmentService,
    private authService: AuthService
  ) {
    this.bookingForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[(]?[0-9]{3,4}[)]?[-\s.]?[0-9]{3,4}[-\s.]?[0-9]{4,6}$/)]],
      email: ['', [Validators.email]],
      service: ['', [Validators.required]],
      date: ['', [Validators.required]],
      time: ['', [Validators.required]],
      notes: ['']
    });
  }

  ngOnInit(): void {
    // Form fields start clean and empty by default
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

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const val = this.bookingForm.value;

    setTimeout(() => {
      this.appointmentService.addAppointment({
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
    }, 600);
  }

  resetBooking(): void {
    this.isBookedSuccess = false;
    this.bookingForm.reset({
      fullName: '',
      phone: '',
      email: '',
      service: '',
      date: '',
      time: '',
      notes: ''
    });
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