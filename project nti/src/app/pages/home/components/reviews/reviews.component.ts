import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AppointmentService, ReviewItem } from '../../../../services/appointment.service';

@Component({
  selector: 'app-home-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class HomeReviewsComponent implements OnInit, OnDestroy {
  reviews: ReviewItem[] = [];
  private sub = new Subscription();

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit(): void {
    this.sub.add(
      this.appointmentService.reviews$.subscribe((list: ReviewItem[]) => {
        this.reviews = list.slice(0, 6);
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
