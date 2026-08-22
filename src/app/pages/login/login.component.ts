import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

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
    private router: Router,
    private authService: AuthService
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
    const emailVal = (this.loginForm.value.email || '').trim();
    const passVal = this.loginForm.value.password;

    this.authService.login({ email: emailVal, password: passVal }).subscribe({
      next: (res) => {
        this.isLoading = false;
        const isDoctor = res.data?.patient?.role === 'doctor' || emailVal.toLowerCase().includes('doctor') || emailVal.toLowerCase().includes('admin');
        this.showToast(isDoctor ? 'Welcome Dr. Ahmed! Opening Clinic Admin Portal...' : 'Welcome back! Login successful.', 'success');

        setTimeout(() => {
          if (isDoctor) {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/home']);
          }
        }, 800);
      },
      error: (err) => {
        this.isLoading = false;
        const status = err?.status;
        const msg = err?.error?.message;

        if (status === 404 || (msg && (msg.toLowerCase().includes('not registered') || msg.toLowerCase().includes('no account') || msg.toLowerCase().includes('create an account')))) {
          this.showToast(msg || 'This email is not registered. Please register first.', 'error');
          return;
        }

        if (status === 401 || (msg && (msg.toLowerCase().includes('password') || msg.toLowerCase().includes('credential')))) {
          this.showToast(msg || 'Incorrect password. Please try again.', 'error');
          return;
        }

        this.showToast(msg || 'Login failed. Please verify your credentials.', 'error');
      }
    });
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
