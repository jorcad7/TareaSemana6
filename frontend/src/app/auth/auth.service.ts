import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, retry, switchMap, tap, throwError, timer } from 'rxjs';

interface AuthResponse {
  user: { name: string; email: string };
  csrfToken?: string;
}

interface CsrfResponse {
  csrfToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly username = signal<string | null>(this.readStoredUsername());
  private csrfToken: string | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  get csrfHeaderToken(): string | null {
    return this.csrfToken;
  }

  checkSession(): Observable<boolean> {
    return this.http.get<AuthResponse>('/api/session.php').pipe(
      retry({ count: 1, delay: (_error, retryCount) => timer(retryCount * 250) }),
      tap((response) => this.setUser(response.user.name)),
      map(() => true),
      catchError((error: unknown) => {
        this.clearUser();
        return error instanceof HttpErrorResponse && error.status === 401
          ? of(false)
          : throwError(() => error);
      }),
    );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.postWithFreshCsrf<AuthResponse>('/api/login.php', { email, password }).pipe(
      tap((response) => {
        if (response.csrfToken) {
          this.csrfToken = response.csrfToken;
        }
        this.setUser(response.user.name);
      }),
    );
  }

  register(data: {
    nombre: string;
    apellido: string;
    genero: string;
    email: string;
    password: string;
    telefono: string;
  }): Observable<{ message: string }> {
    return this.postWithFreshCsrf<{ message: string }>('/api/register.php', data);
  }

  logout(): Observable<{ message: string }> {
    return this.postWithFreshCsrf<{ message: string }>('/api/logout.php', {}).pipe(
      tap(() => this.clearUser()),
    );
  }

  clearUser(): void {
    this.username.set(null);
    localStorage.removeItem('username');
    this.csrfToken = null;
  }

  redirectToLogin(): void {
    this.clearUser();
    void this.router.navigate(['/login']);
  }

  private postWithFreshCsrf<T>(url: string, body: object): Observable<T> {
    return this.fetchCsrf().pipe(
      switchMap((token) => {
        this.csrfToken = token;
        return this.http.post<T>(url, body).pipe(
          catchError((error: unknown) => {
            if (!(error instanceof HttpErrorResponse) || error.status !== 403) {
              return throwError(() => error);
            }
            this.csrfToken = null;
            return this.fetchCsrf().pipe(
              tap((refreshedToken) => { this.csrfToken = refreshedToken; }),
              switchMap(() => this.http.post<T>(url, body)),
            );
          }),
        );
      }),
    );
  }

  private fetchCsrf(): Observable<string> {
    if (this.csrfToken) {
      return of(this.csrfToken);
    }
    return this.http.get<CsrfResponse>('/api/csrf.php').pipe(
      retry({ count: 1, delay: (_error, retryCount) => timer(retryCount * 250) }),
      map((response) => response.csrfToken),
    );
  }

  private setUser(name: string): void {
    this.username.set(name);
    localStorage.setItem('username', name);
  }

  private readStoredUsername(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem('username');
  }
}
