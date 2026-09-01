import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DoctorPageComponent } from './pages/DoctorPage/doctor-page.component';
import { ContactBookingComponent } from './pages/contact/contact.component';
import { AdminComponent } from './pages/admin/admin.component';
import { PatientPortalComponent } from './pages/patient-portal/patient-portal.component';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  // 1. Home Page (Dr. Ahmed Hassan Clinic Home)
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },

  // 2. Doctor Profile / About Page route
  { path: 'doctors', component: DoctorPageComponent },
  { path: 'about', component: DoctorPageComponent },

  // 3. Contact & Appointment Booking routes
  { path: 'contact', component: ContactBookingComponent },
  { path: 'book', component: ContactBookingComponent },

  // 4. Patient Self-Service Portal (My Appointments & Reviews)
  { path: 'my-appointments', component: PatientPortalComponent },
  { path: 'patient-portal', component: PatientPortalComponent },

  // 5. Sign In Route
  { path: 'login', component: LoginComponent },

  // 6. Register Route
  { path: 'register', component: RegisterComponent },

  // 7. Clinic Admin Portal (Protected: Only Admin / Doctor can access)
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: 'dashboard', component: AdminComponent, canActivate: [adminGuard] },

  // 8. Wildcard fallback: Redirect any unknown path back to home page
  { path: '**', redirectTo: '' }
];

