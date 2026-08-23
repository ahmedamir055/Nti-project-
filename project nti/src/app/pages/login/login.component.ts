import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  showPassword = false;
  isLoading = false;
  isUnauthorizedNotice = false;
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['unauthorized'] === 'true' || params['returnUrl']?.includes('admin')) {
        this.isUnauthorizedNotice = true;
      }
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }



  onSubmit(): void {
    if (this.loginForm.invalid) {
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

        const returnUrl = this.route.snapshot.queryParams['returnUrl'];

        setTimeout(() => {
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else if (isDoctor) {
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

  private showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;

    setTimeout(() => {
      this.toastMessage = null;
    }, 3500);
  }
}
