  
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Menggunakan BehaviorSubject untuk melacak status login di aplikasi
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  
  private apiUrl = '/api/v1/auth'; // Adjust if needed

  constructor(private http: HttpClient) { }

  // Cek login berdasarkan state di service
  isLoggedIn(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  logout(): void {
    this.http
      .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .subscribe({
        next: () => {
          this.isAuthenticatedSubject.next(false);
          // Tidak perlu localStorage.removeItem('token') karena token ada di cookie
        },
        error: () => {
          this.isAuthenticatedSubject.next(false);
        }
      });
  }

  // Login menggunakan 'any' agar tidak perlu file request/response khusus
  login(email: string, password: string): Observable<any> {
    return this.http
      .post<any>(
        `${this.apiUrl}/login`, 
        { email, password }, // Body request langsung dibuat di sini
        { withCredentials: true } // PENTING: Mengizinkan pengiriman/penerimaan cookie
      )
      .pipe(
        tap((response) => {
          this.isAuthenticatedSubject.next(true);
        }),
        catchError(this.handleError)
      );
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data)
      .pipe(catchError(this.handleError));
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email })
      .pipe(catchError(this.handleError));
  }

  getProfile(): Observable<any> {
    return this.http.get('/api/v1/users/me')
      .pipe(catchError(this.handleError));
  }

  updateProfile(data: any): Observable<any> {
    return this.http.put('/api/v1/users/me', data)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let msg = 'An unknown error occurred';
    if (error.error && error.error.message) {
      msg = error.error.message;
    } else if (error.status === 0) {
      msg = 'Cannot connect to server';
    }
    return throwError(() => msg);
  }
}
