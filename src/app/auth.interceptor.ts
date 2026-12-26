import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, of, shareReplay, switchMap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { AuthStore } from './auth.store';

let refreshRequest$: Observable<any> | null = null;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthStore);
  const api = inject(ApiService);
  const accessToken = auth.accessToken();

  const authenticated =
    accessToken && !request.url.includes('/auth/login') && !request.url.includes('/auth/refresh')
      ? request.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } })
      : request;

  return next(authenticated).pipe(
    catchError((error: HttpErrorResponse) => {
      const expired = error.status === 401 || !!error.headers.get('X-Token-Expired');
      if (!expired || request.url.includes('/auth/')) {
        return throwError(() => error);
      }

      if (!refreshRequest$) {
        const refreshToken = auth.refreshToken();
        refreshRequest$ = (
          refreshToken
            ? api.refresh(refreshToken)
            : api.relogin()
        ).pipe(
          catchError(() => api.relogin()),
          shareReplay(1),
        );
      }

      return refreshRequest$.pipe(
        switchMap((authResponse) => {
          refreshRequest$ = null;
          auth.save(authResponse);
          const retry = request.clone({
            setHeaders: { Authorization: `Bearer ${authResponse.accessToken}` },
          });
          return next(retry);
        }),
        catchError((refreshError) => {
          refreshRequest$ = null;
          auth.clear();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
