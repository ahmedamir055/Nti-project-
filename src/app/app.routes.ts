import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';

export const routes: Routes = [
  // 1. Default route: Redirect empty path to login
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // 2. Sign In Route
  { path: 'login', component: LoginComponent },

  // 3. Register Route
  { path: 'register', component: RegisterComponent },

  // 4. Wildcard fallback: Redirect any unknown path back to login
  { path: '**', redirectTo: 'login' }
];
