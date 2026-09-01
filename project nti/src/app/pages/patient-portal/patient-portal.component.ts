import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AppointmentService, Appointment } from '../../services/appointment.service';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-patient-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, NavbarComponent, FooterComponent],
  templateUrl: './patient-portal.component.html',
  styleUrl: './patient-portal.component.css'
})
export class PatientPortalComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  appointments: Appointment[] = [];
  isLoading = true;
  filterTab: 'ALL' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED' = 'ALL';

  // Review Modal State
  isReviewModalOpen = false;
  selectedAppointmentForReview: Appointment | null = null;
  reviewForm: FormGroup;
  isSubmittingReview = false;
  hoverRating = 0;

  // Cancel Modal State
  isCancelModalOpen = false;
  selectedAppointmentForCancel: Appointment | null = null;
  isCancelling = false;

  // Toast
  toastMessage: string | null = null;
  toastType: 'success' | 'error' | 'info' = 'success';

  private sub = new Subscription();

  constructor(
    private appointmentService: AppointmentService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.reviewForm = this.fb.group({
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/my-appointments' } });
      return;
    }

    this.loadAppointments();

    this.sub.add(
      this.authService.currentUser$.subscribe(u => {
        this.currentUser = u;
        if (!u) {
          this.router.navigate(['/login']);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.sub.add(
      this.appointmentService.getMyPatientAppointments().subscribe({
        next: (list) => {
          this.appointments = list;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      })
    );
  }

  get filteredAppointments(): Appointment[] {
    const today = new Date().toISOString().split('T')[0];
    return this.appointments.filter(item => {
      if (this.filterTab === 'UPCOMING') {
        return (item.status === 'Pending' || item.status === 'Confirmed') && item.date >= today;
      }
      if (this.filterTab === 'COMPLETED') {
        return item.status === 'Completed';
      }
      if (this.filterTab === 'CANCELLED') {
        return item.status === 'Cancelled';
      }
      return true;
    });
  }

  get upcomingCount(): number {
    const today = new Date().toISOString().split('T')[0];
    return this.appointments.filter(
      a => (a.status === 'Pending' || a.status === 'Confirmed') && a.date >= today
    ).length;
  }

  get completedCount(): number {
    return this.appointments.filter(a => a.status === 'Completed').length;
  }

  // Cancel flow
  openCancelModal(appointment: Appointment): void {
    this.selectedAppointmentForCancel = appointment;
    this.isCancelModalOpen = true;
  }

  closeCancelModal(): void {
    this.isCancelModalOpen = false;
    this.selectedAppointmentForCancel = null;
  }

  async confirmCancel(): Promise<void> {
    if (!this.selectedAppointmentForCancel) return;
    this.isCancelling = true;

    try {
      await this.appointmentService.cancelPatientBooking(this.selectedAppointmentForCancel.id);
      this.isCancelling = false;
      this.closeCancelModal();
      this.showToast('Your appointment has been cancelled.', 'info');
      this.loadAppointments();
    } catch {
      this.isCancelling = false;
      this.showToast('Could not cancel appointment. Please try again.', 'error');
    }
  }

  // Review flow
  openReviewModal(appointment: Appointment): void {
    this.selectedAppointmentForReview = appointment;
    this.reviewForm.reset({
      rating: 5,
      comment: ''
    });
    this.hoverRating = 5;
    this.isReviewModalOpen = true;
  }

  closeReviewModal(): void {
    this.isReviewModalOpen = false;
    this.selectedAppointmentForReview = null;
  }

  setRating(val: number): void {
    this.reviewForm.patchValue({ rating: val });
  }

  async submitReview(): Promise<void> {
    if (this.reviewForm.invalid || !this.selectedAppointmentForReview) {
      this.reviewForm.markAllAsTouched();
      return;
    }

    this.isSubmittingReview = true;
    const { rating, comment } = this.reviewForm.value;

    try {
      await this.appointmentService.submitReview({
        bookingId: this.selectedAppointmentForReview.id,
        rating,
        comment
      });
      this.isSubmittingReview = false;
      this.closeReviewModal();
      this.showToast('Thank you! Your review has been submitted.', 'success');
      this.loadAppointments();
    } catch {
      this.isSubmittingReview = false;
      this.showToast('Failed to submit review. Please try again.', 'error');
    }
  }

  private showToast(message: string, type: 'success' | 'error' | 'info' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => {
      this.toastMessage = null;
    }, 4000);
  }
}
