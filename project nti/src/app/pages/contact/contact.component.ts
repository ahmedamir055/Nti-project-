import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AppointmentService } from '../../services/appointment.service';

@Component({
  selector: 'app-contact-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NavbarComponent, FooterComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactBookingComponent {
  bookingForm: FormGroup;
  isLoading = false;
  isBookedSuccess = false;
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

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
    private appointmentService: AppointmentService
  ) {
    // Set default date to tomorrow's date formatted as YYYY-MM-DD
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const defaultDateStr = tomorrow.toISOString().split('T')[0];

    this.bookingForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[(]?[0-9]{3,4}[)]?[-\s.]?[0-9]{3,4}[-\s.]?[0-9]{4,6}$/)]],
      date: [defaultDateStr, [Validators.required]],
      time: ['4:30 PM', [Validators.required]],
      notes: ['']
    });
  }

  // Helper getters
  get fullName() {
    return this.bookingForm.get('fullName');
  }

  get phone() {
    return this.bookingForm.get('phone');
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

    // Simulate booking request and save to shared service
    setTimeout(() => {
      const val = this.bookingForm.value;
      this.appointmentService.addAppointment({
        fullName: val.fullName,
        phone: val.phone,
        date: val.date,
        time: val.time,
        notes: val.notes,
        status: 'Pending',
        service: 'General Dermatology Consultation'
      });

      this.isLoading = false;
      this.isBookedSuccess = true;
      this.showToast('Appointment booked successfully! We will contact you to confirm.', 'success');
    }, 800);
  }

  resetBooking(): void {
    this.isBookedSuccess = false;
    this.bookingForm.reset({
      date: new Date().toISOString().split('T')[0],
      time: '4:30 PM'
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
