import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card" aria-labelledby="login-title">
      <h1 id="login-title">Iniciar sesión</h1>
      <p class="subtitle">Ingresa con tu cuenta registrada.</p>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label for="email">Correo electrónico</label>
        <input id="email" type="email" formControlName="email" autocomplete="username"
          [attr.aria-invalid]="form.controls.email.invalid && form.controls.email.touched"
          aria-describedby="email-error">
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <p class="field-error" id="email-error">Escribe un correo electrónico válido.</p>
        }

        <label for="password">Contraseña</label>
        <input id="password" type="password" formControlName="password" autocomplete="current-password"
          [attr.aria-invalid]="form.controls.password.invalid && form.controls.password.touched"
          aria-describedby="password-error">
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <p class="field-error" id="password-error">La contraseña es obligatoria.</p>
        }

        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <button type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Validando…' : 'Entrar' }}
        </button>
      </form>
      <p class="footer">¿No tienes cuenta? <a routerLink="/register">Crear cuenta</a></p>
    </section>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    this.error.set('');
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.login(this.form.getRawValue().email, this.form.getRawValue().password).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destination = returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
          ? returnUrl
          : '/dashboard';
        void this.router.navigateByUrl(destination);
      },
      error: (failure: unknown) => {
        this.error.set(failure instanceof HttpErrorResponse
          ? failure.status === 401
            ? 'Correo o contraseña incorrectos.'
            : failure.status === 0
              ? 'No se pudo conectar. Verifica tu conexión e inténtalo nuevamente.'
              : failure.error?.error ?? 'Ocurrió un error. Inténtalo nuevamente.'
          : 'Ocurrió un error. Inténtalo nuevamente.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
