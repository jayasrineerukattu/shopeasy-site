import { Injectable, signal, computed } from '@angular/core';
import { Product, CartItem } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private items = signal<CartItem[]>([]);

  cartItems = this.items.asReadonly();

  totalItems = computed(() =>
    this.items().reduce(
      (total, item) => total + item.quantity,
      0
    )
  );

  totalAmount = computed(() =>
    this.items().reduce(
      (total, item) =>
        total + item.product.price * item.quantity,
      0
    )
  );

  addToCart(product: Product): void {

    this.items.update(items => {

      const existing = items.find(
        item => item.product.id === product.id
      );

      if (existing) {
        return items.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...items,
        { product, quantity: 1 }
      ];
    });
  }

  removeFromCart(id: number): void {
    this.items.update(items =>
      items.filter(item => item.product.id !== id)
    );
  }

  clearCart(): void {
    this.items.set([]);
  }
}
