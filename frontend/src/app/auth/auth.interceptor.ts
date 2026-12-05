import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const credentialsInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
  const headers = isMutation && auth.csrfHeaderToken
    ? request.headers.set('X-CSRF-Token', auth.csrfHeaderToken)
    : request.headers;

  return next(request.clone({ withCredentials: true, headers })).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !request.url.endsWith('/login.php')
      ) {
        auth.redirectToLogin();
      }
      return throwError(() => error);
    }),
  );
};
