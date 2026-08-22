import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.getCurrentUser();
  const token = authService.getToken();

  // Allow access if logged in as doctor or admin
  if (token && currentUser && authService.isDoctor()) {
    return true;
  }

  // Otherwise, deny access and redirect to login
  router.navigate(['/login'], { queryParams: { returnUrl: state.url, unauthorized: true } });
  return false;
};
