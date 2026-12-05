import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card" aria-labelledby="register-title">
      <h1 id="register-title">Crear cuenta</h1>
      <p class="subtitle">Completa tus datos para registrarte.</p>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label for="nombre">Nombre</label>
        <input id="nombre" formControlName="nombre" autocomplete="given-name" maxlength="100">
        @if (form.controls.nombre.touched && form.controls.nombre.invalid) {
          <p class="field-error">El nombre es obligatorio.</p>
        }

        <label for="apellido">Apellido</label>
        <input id="apellido" formControlName="apellido" autocomplete="family-name" maxlength="100">
        @if (form.controls.apellido.touched && form.controls.apellido.invalid) {
          <p class="field-error">El apellido es obligatorio.</p>
        }

        <label for="genero">Género</label>
        <select id="genero" formControlName="genero">
          <option value="">Selecciona una opción</option>
          <option value="m">Masculino</option>
          <option value="f">Femenino</option>
          <option value="o">Otro</option>
        </select>

        <label for="email">Correo electrónico</label>
        <input id="email" type="email" formControlName="email" autocomplete="email" maxlength="254">

        <label for="password">Contraseña</label>
        <input id="password" type="password" formControlName="password" autocomplete="new-password">
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <p class="field-error">Usa al menos 8 caracteres.</p>
        }

        <label for="telefono">Teléfono <span class="optional">(opcional)</span></label>
        <input id="telefono" type="tel" formControlName="telefono" autocomplete="tel" maxlength="30">

        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        @if (success()) { <p class="success" role="status">{{ success() }}</p> }
        <button type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Creando…' : 'Crear cuenta' }}
        </button>
      </form>
      <p class="footer">¿Ya tienes cuenta? <a routerLink="/login">Iniciar sesión</a></p>
    </section>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    genero: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    telefono: [''],
  });

  submit(): void {
    this.error.set('');
    this.success.set('');
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.register(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.success.set(response.message);
        this.form.reset();
        window.setTimeout(() => void this.router.navigate(['/login']), 1200);
      },
      error: (failure: unknown) => {
        this.error.set(failure instanceof HttpErrorResponse
          ? failure.error?.error ?? 'No se pudo crear la cuenta. Inténtalo nuevamente.'
          : 'Ocurrió un error. Inténtalo nuevamente.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
