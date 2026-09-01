import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { PatientReviewComponent, Review } from '../patient-review/patient-review.component';
import { AppointmentService, ReviewItem } from '../../../services/appointment.service';

@Component({
  selector: 'app-patient-reviews',
  standalone: true,
  imports: [CommonModule, PatientReviewComponent],
  templateUrl: './patient-reviews.component.html',
  styleUrl: './patient-reviews.component.css'
})
export class PatientReviewsComponent implements OnInit, OnDestroy {
  reviews: Review[] = [];
  private sub = new Subscription();

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit(): void {
    this.sub.add(
      this.appointmentService.reviews$.subscribe((list: ReviewItem[]) => {
        this.reviews = list.map((r: ReviewItem) => ({
          name: r.name,
          date: r.date,
          rating: r.rating,
          comment: r.comment
        }));
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
