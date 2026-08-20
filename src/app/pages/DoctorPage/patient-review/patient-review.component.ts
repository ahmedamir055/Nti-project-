import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Review {
  name: string;
  date: string;
  rating: number;
  comment: string;
}

@Component({
  selector: 'app-patient-review',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './patient-review.component.html',
  styleUrl: './patient-review.component.css'
})
export class PatientReviewComponent {
  @Input() review!: Review;
}
