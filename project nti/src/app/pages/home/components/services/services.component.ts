import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface ServiceItem {
  id: string;
  icon: string;
  title: string;
  category: string;
  description: string;
  highlights: string[];
}

@Component({
  selector: 'app-home-services',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './services.component.html',
  styleUrl: './services.component.css'
})
export class HomeServicesComponent {
  readonly services: ServiceItem[] = [
    {
      id: 'acne-scars',
      icon: 'sparkles',
      category: 'Medical & Cosmetic',
      title: 'Acne & Scar Solutions',
      description: 'Advanced protocols combining medical therapeutics, gentle chemical peels, and fractional laser skin resurfacing.',
      highlights: ['Customized Skincare Regimen', 'Fractional CO2 Laser', 'Post-Acne Scar Reduction']
    },
    {
      id: 'cosmetic-antiaging',
      icon: 'heart',
      category: 'Aesthetic Dermatology',
      title: 'Cosmetic & Anti-Aging',
      description: 'Precision anti-aging treatments designed to restore natural facial volume, reduce wrinkles, and enhance skin radiance.',
      highlights: ['Botox & Dysport', 'Hyaluronic Acid Fillers', 'Skin Boosters & Mesotherapy']
    },
    {
      id: 'laser-therapies',
      icon: 'zap',
      category: 'Advanced Tech',
      title: 'Laser & Pigmentation Care',
      description: 'State-of-the-art laser treatments for sun damage, melasma, hyperpigmentation, vascular lesions, and skin rejuvenation.',
      highlights: ['Q-Switched Laser', 'Pigmentation Correction', 'Vascular & Rosacea Treatment']
    },
    {
      id: 'skin-cancer',
      icon: 'shield',
      category: 'Preventive Care',
      title: 'Mole Check & Skin Screening',
      description: 'Comprehensive digital dermoscopy screenings for early detection, mole mapping, and biopsy of suspicious skin lesions.',
      highlights: ['Digital Mole Mapping', 'Early Melanoma Detection', 'Minor Surgical Excision']
    },
    {
      id: 'hair-scalp',
      icon: 'user-check',
      category: 'Hair Health',
      title: 'Hair Loss & Scalp Therapy',
      description: 'Targeted clinical solutions for androgenetic alopecia, telogen effluvium, and scalp disorders with regenerative medicine.',
      highlights: ['Autologous PRP Therapy', 'Hair Growth Mesotherapy', 'Dermatoscopic Scalp Analysis']
    },
    {
      id: 'general-pediatric',
      icon: 'activity',
      category: 'General Care',
      title: 'General & Pediatric Skin Care',
      description: 'Compassionate diagnosis and management of chronic skin conditions including eczema, psoriasis, dermatitis, and fungal infections.',
      highlights: ['Eczema & Atopic Dermatitis', 'Psoriasis Management', 'Pediatric Gentle Treatments']
    }
  ];
}
