import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { ApiService, KitchenOrder } from './api.service';
import { AuthStore } from './auth.store';

export const OrdersStore = signalStore(
  { providedIn: 'root' },
  withState({
    orders: [] as KitchenOrder[],
    loading: false,
    error: null as string | null,
  }),
  withMethods((store, api = inject(ApiService), auth = inject(AuthStore)) => ({
    refresh() {
      const accessToken = auth.accessToken();
      if (!accessToken) return;
      patchState(store, { loading: true, error: null });
      api.queue().subscribe({
        next: (orders) => patchState(store, { orders, loading: false }),
        error: (error: unknown) => patchState(store, {
          loading: false,
          error: this.errorMessage(error),
        }),
      });
    },
    updateStatus(id: number | string, status: string) {
      const accessToken = auth.accessToken();
      if (!accessToken) return;
      api.updateStatus(id, status).subscribe({
        next: () => this.refresh(),
        error: (error: unknown) => patchState(store, { error: this.errorMessage(error) }),
      });
    },
    errorMessage(error: unknown): string {
      const response = error as { error?: { message?: string }; message?: string };
      return response.error?.message ?? response.message ?? 'Unable to load orders';
    },
  })),
);
