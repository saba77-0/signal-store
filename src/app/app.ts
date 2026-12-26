import { Component, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import { AuthStore } from './auth.store';
import { OrdersStore } from './orders.store';

@Component({
  imports: [FormsModule, JsonPipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  readonly auth = inject(AuthStore);
  readonly orders = inject(OrdersStore);

  email = 'kitchen@itstep.ge';
  password = 'Kitchen123!';

  private readonly queueEffect = effect(() => {
    if (this.auth.accessToken()) {
      this.orders.refresh();
    }
  });

  login(): void {
    this.auth.login(this.email, this.password);
  }

  logout(): void {
    this.auth.clear();
  }
}
