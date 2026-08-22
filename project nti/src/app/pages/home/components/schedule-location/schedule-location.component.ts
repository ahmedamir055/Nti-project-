import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-schedule-location',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './schedule-location.component.html',
  styleUrl: './schedule-location.component.css'
})
export class HomeScheduleLocationComponent {
  readonly schedule = [
    { day: 'Sunday', hours: '4:00 PM – 9:00 PM', isOpen: true, isToday: true },
    { day: 'Monday', hours: '4:00 PM – 9:00 PM', isOpen: true, isToday: false },
    { day: 'Tuesday', hours: '4:00 PM – 9:00 PM', isOpen: true, isToday: false },
    { day: 'Wednesday', hours: '4:00 PM – 9:00 PM', isOpen: true, isToday: false },
    { day: 'Thursday', hours: '4:00 PM – 9:00 PM', isOpen: true, isToday: false },
    { day: 'Saturday', hours: '2:00 PM – 7:00 PM', isOpen: true, isToday: false },
    { day: 'Friday', hours: 'Closed (Emergency on Call)', isOpen: false, isToday: false }
  ];
}
