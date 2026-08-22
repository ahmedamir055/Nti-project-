import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-booking-cta',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './booking-cta.component.html',
  styleUrl: './booking-cta.component.css'
})
export class HomeBookingCtaComponent {}
