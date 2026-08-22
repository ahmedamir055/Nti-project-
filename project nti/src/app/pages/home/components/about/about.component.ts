import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class HomeAboutComponent {
  readonly credentials = [
    { title: 'MBBCh in Medicine & Surgery', subtitle: 'Cairo University Faculty of Medicine' },
    { title: 'Master of Science (MSc) in Dermatology & Venereology', subtitle: 'Kasr Al Ainy Medical School' },
    { title: 'Fellow of Dermatologic Surgery & Laser Medicine', subtitle: 'International Society of Dermatology' },
    { title: 'Certified Dermoscopist', subtitle: 'International Dermoscopy Society (IDS)' }
  ];

  readonly coreValues = [
    {
      title: 'Evidence-Based Care',
      desc: 'Treatments backed by the latest global clinical research and medical guidelines.'
    },
    {
      title: 'State-of-the-Art Technology',
      desc: 'Utilizing US FDA-cleared laser systems, digital dermoscopy, and strict sterilization.'
    },
    {
      title: 'Patient-First Focus',
      desc: 'Detailed consultations, clear explanations, and customized treatment pathways.'
    }
  ];
}
