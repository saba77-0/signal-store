import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { ApiService, AuthResponse } from './api.service';

const ACCESS_KEY = 'kitchen_access_token';
const REFRESH_KEY = 'kitchen_refresh_token';

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(() => ({
    accessToken: typeof window === 'undefined' ? null : localStorage.getItem(ACCESS_KEY),
    refreshToken: typeof window === 'undefined' ? null : localStorage.getItem(REFRESH_KEY),
    loading: false,
    error: null as string | null,
  })),
  withMethods((store, api = inject(ApiService)) => ({
    login(email: string, password: string) {
      patchState(store, { loading: true, error: null });
      api.login(email, password).subscribe({
        next: (auth) => {
          this.save(auth);
          patchState(store, { loading: false });
        },
        error: (error: unknown) => patchState(store, {
          loading: false,
          error: this.errorMessage(error),
        }),
      });
    },
    save(auth: AuthResponse) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(ACCESS_KEY, auth.accessToken);
        localStorage.setItem(REFRESH_KEY, auth.refreshToken);
      }
      patchState(store, {
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        error: null,
      });
    },
    clear() {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(ACCESS_KEY);
        localStorage.removeItem(REFRESH_KEY);
      }
      patchState(store, { accessToken: null, refreshToken: null, error: null });
    },
    errorMessage(error: unknown): string {
      const response = error as { error?: { message?: string }; message?: string };
      return response.error?.message ?? response.message ?? 'Authentication failed';
    },
  })),
);
