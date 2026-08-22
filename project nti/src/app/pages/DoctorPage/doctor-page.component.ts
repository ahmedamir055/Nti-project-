import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { HeroComponent } from './hero/hero.component';
import { AboutComponent } from './about/about.component';
import { WorkingHoursComponent } from './working-hours/working-hours.component';
import { ContactComponent } from './contact/contact.component';
import { PatientReviewsComponent } from './patient-reviews/patient-reviews.component';

@Component({
  selector: 'app-doctor-page',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    FooterComponent,
    HeroComponent,
    AboutComponent,
    WorkingHoursComponent,
    ContactComponent,
    PatientReviewsComponent
  ],
  templateUrl: './doctor-page.component.html',
  styleUrl: './doctor-page.component.css'
})
export class DoctorPageComponent {}
