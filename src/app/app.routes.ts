import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DoctorPageComponent } from './pages/DoctorPage/doctor-page.component';

export const routes: Routes = [
  // 1. Default route: Redirect empty path to doctors page
  { path: '', redirectTo: 'doctors', pathMatch: 'full' },

  // 2. Doctor Profile Page routes
  { path: 'doctors', component: DoctorPageComponent },
  { path: 'home', redirectTo: 'doctors', pathMatch: 'full' },
  { path: 'contact', redirectTo: 'doctors', pathMatch: 'full' },

  // 3. Sign In Route
  { path: 'login', component: LoginComponent },

  // 4. Register Route
  { path: 'register', component: RegisterComponent },

  // TODO: Connect this route to the standalone Book page when created
  { path: 'book', redirectTo: 'doctors', pathMatch: 'full' },

  // 5. Wildcard fallback: Redirect any unknown path back to doctors page
  { path: '**', redirectTo: 'doctors' }
];

