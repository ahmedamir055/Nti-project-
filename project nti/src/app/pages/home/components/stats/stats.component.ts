import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css'
})
export class HomeStatsComponent {
  readonly stats = [
    {
      value: '12+',
      label: 'Years of Practice',
      description: 'Specialized clinical dermatology experience'
    },
    {
      value: '5,000+',
      label: 'Happy Patients',
      description: 'Successful skin & cosmetic treatments'
    },
    {
      value: '4.8 ★',
      label: 'Patient Rating',
      description: 'From 120+ verified patient reviews'
    },
    {
      value: '100%',
      label: 'Board Certified',
      description: 'Highest international medical standards'
    }
  ];
}
