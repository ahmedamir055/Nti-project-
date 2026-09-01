import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, catchError, of, throwError, timeout } from 'rxjs';

export interface User {
  id: number | string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    patient: User;
    token: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';
  private tokenKey = 'hassan_derma_jwt_token';
  private userKey = 'hassan_derma_current_user';
  private usersListKey = 'hassan_derma_registered_users';

  private currentUserSubject = new BehaviorSubject<User | null>(this.getCurrentUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initDefaultUsers();
  }

  private initDefaultUsers(): void {
    try {
      const existing = localStorage.getItem(this.usersListKey);
      if (!existing) {
        const defaultUsers = [
          { id: 1, name: 'Dr. Ahmed Hassan', email: 'doctor@gmail.com', password: 'doctor123', role: 'doctor', phone: '+20 123 456 7890' },
          { id: 2, name: 'Demo Patient', email: 'patient@gmail.com', password: 'password123', role: 'patient', phone: '+20 100 000 0000' }
        ];
        localStorage.setItem(this.usersListKey, JSON.stringify(defaultUsers));
      }
    } catch (e) {
      console.warn('Init local users error:', e);
    }
  }

  private getLocalUsers(): any[] {
    try {
      const data = localStorage.getItem(this.usersListKey);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveLocalUser(user: any): void {
    try {
      const users = this.getLocalUsers();
      const existingIndex = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
      if (existingIndex >= 0) {
        users[existingIndex] = { ...users[existingIndex], ...user };
      } else {
        users.push(user);
      }
      localStorage.setItem(this.usersListKey, JSON.stringify(users));
    } catch (e) {
      console.warn('Save local user error:', e);
    }
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    const cleanEmail = (credentials.email || '').trim().toLowerCase();
    const cleanPass = credentials.password || '';

    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email: cleanEmail, password: cleanPass }).pipe(
      timeout(8000),
      tap(res => {
        if (res.success && res.data) {
          this.setSession(res.data.token, res.data.patient);
          this.saveLocalUser({ ...res.data.patient, password: cleanPass });
        }
      }),
      catchError(err => {
        // If the server responded with a specific status code (404, 401, 400, etc.), propagate it directly
        if (err.status && err.status !== 0) {
          return throwError(() => err);
        }

        // Offline / Network unreachable fallback: check local store
        const users = this.getLocalUsers();
        const found = users.find(u => u.email.toLowerCase() === cleanEmail);

        if (!found) {
          return throwError(() => ({
            status: 404,
            error: { success: false, message: 'This email is not registered. Please register first.' }
          }));
        }

        if (found.password && found.password !== cleanPass) {
          return throwError(() => ({
            status: 401,
            error: { success: false, message: 'Incorrect password. Please try again.' }
          }));
        }

        // Mock success response
        const fallbackRes: AuthResponse = {
          success: true,
          message: 'Login successful',
          data: {
            token: 'fallback_token_' + Date.now(),
            patient: {
              id: found.id || Date.now(),
              name: found.name || 'User',
              email: found.email,
              phone: found.phone || '',
              role: found.role || 'patient'
            }
          }
        };
        this.setSession(fallbackRes.data.token, fallbackRes.data.patient);
        return of(fallbackRes);
      })
    );
  }

  register(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }): Observable<AuthResponse> {
    const cleanEmail = (data.email || '').trim().toLowerCase();

    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { ...data, email: cleanEmail }).pipe(
      timeout(8000),
      tap(res => {
        if (res.success && res.data) {
          this.setSession(res.data.token, res.data.patient);
          this.saveLocalUser({ ...res.data.patient, password: data.password });
        }
      }),
      catchError(err => {
        // If server responded with a status (409, 400, etc.), propagate it directly
        if (err.status && err.status !== 0) {
          return throwError(() => err);
        }

        // Offline fallback: check if user already registered locally
        const users = this.getLocalUsers();
        const existing = users.find(u => u.email.toLowerCase() === cleanEmail);

        if (existing) {
          return throwError(() => ({
            status: 409,
            error: { success: false, message: 'This email is already registered. Please login instead.' }
          }));
        }

        if (data.password !== data.confirmPassword) {
          return throwError(() => ({
            status: 400,
            error: { success: false, message: 'Password and confirm password do not match.' }
          }));
        }

        const newPatient: User = {
          id: Date.now(),
          name: data.name,
          email: cleanEmail,
          phone: data.phone,
          role: 'patient'
        };

        this.saveLocalUser({ ...newPatient, password: data.password });

        const fallbackRes: AuthResponse = {
          success: true,
          message: 'Patient registered successfully',
          data: {
            token: 'fallback_token_' + Date.now(),
            patient: newPatient
          }
        };

        this.setSession(fallbackRes.data.token, fallbackRes.data.patient);
        return of(fallbackRes);
      })
    );
  }

  setSession(token: string, user: User): void {
    try {
      localStorage.setItem(this.tokenKey, token);
      localStorage.setItem(this.userKey, JSON.stringify(user));
      this.currentUserSubject.next(user);
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  getToken(): string | null {
    try {
      return localStorage.getItem(this.tokenKey);
    } catch (e) {
      return null;
    }
  }

  getCurrentUser(): User | null {
    try {
      const u = localStorage.getItem(this.userKey);
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isDoctor(): boolean {
    const user = this.getCurrentUser();
    return Boolean(
      user?.role === 'doctor' ||
      user?.email?.toLowerCase().includes('doctor') ||
      user?.email?.toLowerCase().includes('admin')
    );
  }

  logout(): void {
    try {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
      this.currentUserSubject.next(null);
    } catch (e) {
      console.warn('LocalStorage removal error:', e);
    }
  }
}
