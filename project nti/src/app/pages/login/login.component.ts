import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  // 1. Reactive form instance
  loginForm: FormGroup;

  // 2. UI State variables
  showPassword = false;
  isLoading = false;
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    // Initialize form with validation rules
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // Helper getters for template validation
  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  // Toggle password visibility
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  // Handle form submission
  onSubmit(): void {
    if (this.loginForm.invalid) {
      // Mark all fields as touched to trigger error messages
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    // Simulate API login request & store user session
    setTimeout(() => {
      this.isLoading = false;
      
      // Save authenticated user details to localStorage
      try {
        localStorage.setItem('currentUser', JSON.stringify({
          email: this.loginForm.value.email,
          token: 'jwt_mock_' + Math.random().toString(36).substring(2),
          loggedInAt: new Date().toISOString()
        }));
      } catch (e) {
        console.warn('LocalStorage error:', e);
      }

      const email = (this.loginForm.value.email || '').toLowerCase();
      const isAdmin = email.includes('admin') || email.includes('dr.ahmed') || email.includes('hassan');

      this.showToast(isAdmin ? 'Welcome Dr. Ahmed! Opening Clinic Admin Portal...' : 'Welcome back! Logging into your portal...', 'success');

      // Navigate to Admin or Home page
      setTimeout(() => {
        if (isAdmin) {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/home']);
        }
      }, 1000);
    }, 800);
  }

  // Show a temporary toast message
  private showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;

    setTimeout(() => {
      this.toastMessage = null;
    }, 3500);
  }
}
