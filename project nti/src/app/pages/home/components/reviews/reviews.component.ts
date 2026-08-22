import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ReviewItem {
  name: string;
  treatment: string;
  rating: number;
  date: string;
  comment: string;
}

@Component({
  selector: 'app-home-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class HomeReviewsComponent {
  readonly reviews: ReviewItem[] = [
    {
      name: 'Mariam K.',
      treatment: 'Acne Laser Protocol',
      rating: 5,
      date: '2 weeks ago',
      comment: 'Dr. Ahmed explained every step of the acne scar laser treatment with total clarity. After just 3 sessions, my skin texture has improved tremendously. Highly recommended!'
    },
    {
      name: 'Tarek E.',
      treatment: 'Dermoscopy Mole Screening',
      rating: 5,
      date: '1 month ago',
      comment: 'Professional, calm, and very thorough. He examined all atypical moles with digital dermoscopy and put all my worries to rest. The clinic is spotless.'
    },
    {
      name: 'Yasmine S.',
      treatment: 'Cosmetic Skin Booster',
      rating: 5,
      date: '3 weeks ago',
      comment: 'I was hesitant about aesthetic treatments, but Dr. Ahmed delivered the most natural, glowing results without overdoing anything. Wonderful experience.'
    }
  ];
}
