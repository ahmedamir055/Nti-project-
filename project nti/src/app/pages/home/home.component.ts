import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { HomeHeroComponent } from './components/hero/hero.component';
import { HomeStatsComponent } from './components/stats/stats.component';
import { HomeServicesComponent } from './components/services/services.component';
import { HomeAboutComponent } from './components/about/about.component';
import { HomeScheduleLocationComponent } from './components/schedule-location/schedule-location.component';
import { HomeReviewsComponent } from './components/reviews/reviews.component';
import { HomeBookingCtaComponent } from './components/booking-cta/booking-cta.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    FooterComponent,
    HomeHeroComponent,
    HomeStatsComponent,
    HomeServicesComponent,
    HomeAboutComponent,
    HomeScheduleLocationComponent,
    HomeReviewsComponent,
    HomeBookingCtaComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {}
