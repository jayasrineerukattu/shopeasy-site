import { Component, inject } from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  Router
} from '@angular/router';

import { CommonModule } from '@angular/common';

import { UserService } from './services/user.service';
import { CartService } from './services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink
  ],
  template: `

    <nav class="navbar">

      <a routerLink="/home" class="logo">
        ShopEasy
      </a>

      <div class="nav-links">

        <a routerLink="/home">Home</a>

        <a routerLink="/products">Perfumes</a>

        @if (userService.getCurrentUser()?.role === 'ADMIN') {
          <a routerLink="/admin">Admin Dashboard</a>
        }

        @if (userService.getCurrentUser()?.role === 'USER') {
          <a routerLink="/user">My Dashboard</a>
        }

        @if (userService.isLoggedIn()) {
          <a routerLink="/cart">
            Cart ({{ cartService.totalItems() }})
          </a>
        }

        @if (!userService.isLoggedIn()) {
          <a routerLink="/login">Login</a>
          <a routerLink="/register" class="register-link">
            Register
          </a>
        } @else {
          <button class="logout-btn" (click)="logout()">
            Logout
          </button>
        }

      </div>

    </nav>

    <main>
      <router-outlet></router-outlet>
    </main>

    <footer>
      <h3>ShopEasy Perfume Store</h3>
      <p>Discover Fragrances. Explore Scents. Enjoy Luxury.</p>
      <p>© 2026 ShopEasy. All Rights Reserved.</p>
    </footer>

  `
})
export class App {

  userService = inject(UserService);
  cartService = inject(CartService);

  private router = inject(Router);

  logout(): void {
    this.userService.logout();
    this.router.navigate(['/home']);
  }
}
