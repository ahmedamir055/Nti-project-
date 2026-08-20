import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientReviewComponent, Review } from '../patient-review/patient-review.component';

@Component({
  selector: 'app-patient-reviews',
  standalone: true,
  imports: [CommonModule, PatientReviewComponent],
  templateUrl: './patient-reviews.component.html',
  styleUrl: './patient-reviews.component.css'
})
export class PatientReviewsComponent {
  reviews: Review[] = [
    {
      name: 'Mohamed Ali',
      date: 'March 12, 2026',
      rating: 5.0,
      comment: 'Excellent doctor, very professional and caring. Highly recommended!'
    },
    {
      name: 'Mohamed Ali',
      date: 'March 12, 2026',
      rating: 5.0,
      comment: 'Excellent doctor, very professional and caring. Highly recommended!'
    },
    {
      name: 'Fatma Nour',
      date: 'March 05, 2026',
      rating: 4.0,
      comment: 'Great experience. The clinic is clean and well-organized. Wait time was minimal.'
    },
    {
      name: 'Fatma Nour',
      date: 'March 05, 2026',
      rating: 4.0,
      comment: 'Great experience. The clinic is clean and well-organized. Wait time was minimal.'
    },
    {
      name: 'Youssef Kamel',
      date: 'February 28, 2026',
      rating: 5.0,
      comment: 'Dr. Ahmed took his time to explain everything. Best dermatologist I have visited.'
    },
    {
      name: 'Youssef Kamel',
      date: 'February 28, 2026',
      rating: 5.0,
      comment: 'Dr. Ahmed took his time to explain everything. Best dermatologist I have visited.'
    }
  ];
}
