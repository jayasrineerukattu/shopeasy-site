
import { Component, inject } from '@angular/core';

import {
  CommonModule,
  CurrencyPipe
} from '@angular/common';

import {
  Router,
  RouterLink,
  ActivatedRoute
} from '@angular/router';

import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

import { UserService } from '../services/user.service';
import { ProductService } from '../services/product.service';
import { CartService } from '../services/cart.service';

import { Product } from '../models';

import {
  CategoryUppercasePipe
} from '../pipes/category-uppercase.pipe';

function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {

  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  return password === confirmPassword
    ? null
    : { passwordMismatch: true };
}


// 1. HOME COMPONENT

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <div>
        <p class="tagline">WELCOME TO SHOPEASY PERFUMESTORE</p>

        <h1>Discover Your Next Signature Scent</h1>

        <p>
          Explore a wonderful collection of premium perfumes.
          Read more, learn more and grow every day.
        </p>

        <a routerLink="/products" class="primary-btn">
          Explore Perfumes
        </a>
      </div>

      <div class="hero-image">
        <img
          src="https://images.unsplash.com/photo-1541643600914-78b084683601"
          alt="Perfume Store"
        />
      </div>
    </section>

    <section class="features">
      <h2>Why ShopEasy?</h2>

      <div class="feature-grid">
        <div class="feature-card">
          <h3>Quality Perfumes</h3>
          <p>Find perfumes from different categories.</p>
        </div>

        <div class="feature-card">
          <h3>Easy Shopping</h3>
          <p>Search and add your favourite perfumes.</p>
        </div>

        <div class="feature-card">
          <h3>Affordable Prices</h3>
          <p>Explore perfumes at reasonable prices.</p>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent {}


// 2. REGISTER COMPONENT

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="form-container">
      <h2>Create Your Account</h2>
      <p>Register with ShopEasy Perfume Store</p>

      <form [formGroup]="registerForm" (ngSubmit)="register()">

        <label>Full Name</label>
        <input
          type="text"
          formControlName="name"
          placeholder="Enter your name"
        />

        @if (registerForm.controls.name.touched &&
             registerForm.controls.name.invalid) {
          <small class="error">Name is required.</small>
        }

        <label>Email Address</label>
        <input
          type="email"
          formControlName="email"
          placeholder="Enter your email"
        />

        @if (registerForm.controls.email.touched &&
             registerForm.controls.email.invalid) {
          <small class="error">Enter a valid email address.</small>
        }

        <label>Password</label>
        <input
          type="password"
          formControlName="password"
          placeholder="Minimum 6 characters"
        />

        @if (registerForm.controls.password.touched &&
             registerForm.controls.password.invalid) {
          <small class="error">
            Password must contain at least 6 characters.
          </small>
        }

        <label>Confirm Password</label>
        <input
          type="password"
          formControlName="confirmPassword"
          placeholder="Confirm password"
        />

        @if (registerForm.hasError('passwordMismatch') &&
             registerForm.controls.confirmPassword.touched) {
          <small class="error">Passwords do not match.</small>
        }

        <button type="submit" class="primary-btn"
          [disabled]="registerForm.invalid">
          Register
        </button>

      </form>

      @if (message) {
        <p class="success">{{ message }}</p>
      }

      @if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      }

      <p>
        Already have an account?
        <a routerLink="/login">Login</a>
      </p>
    </div>
  `
})
export class RegisterComponent {

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);

  message = '';
  errorMessage = '';

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required,
      Validators.minLength(6)
    ]],
    confirmPassword: ['', Validators.required]
  }, {
    validators: passwordMatchValidator
  });

  register(): void {

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password } =
      this.registerForm.getRawValue();

    // Role is always USER for public registration.
    const user = {
      name,
      email,
      password,
      role: 'USER'
    };

    this.userService.registerUser(user).subscribe({

      next: () => {
        this.message = 'Registration successful!';

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1000);
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          'Registration failed. Email may already exist.';
      }
    });
  }
}


// 3. LOGIN COMPONENT

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="form-container">

      <h2>Welcome Back!</h2>
      <p>Login to ShopEasy Perfume Store</p>

      <form [formGroup]="loginForm" (ngSubmit)="login()">

        <label>Email</label>
        <input
          type="email"
          formControlName="email"
          placeholder="Enter email"
        />

        <label>Password</label>
        <input
          type="password"
          formControlName="password"
          placeholder="Enter password"
        />

        <button class="primary-btn" type="submit"
          [disabled]="loginForm.invalid">
          Login
        </button>

      </form>

      @if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      }

      <p>
        New user?
        <a routerLink="/register">Create Account</a>
      </p>

    </div>
  `
})
export class LoginComponent {

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);

  errorMessage = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  login(): void {

    if (this.loginForm.invalid) return;

    this.userService.loginUser(
      this.loginForm.getRawValue()
    ).subscribe({

      next: (user) => {

        if (user.role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/user']);
        }

      },

      error: () => {
        this.errorMessage =
          'Invalid email or password. Please try again.';
      }
    });
  }
}


// 4. PRODUCT LIST COMPONENT

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    RouterLink,
    CategoryUppercasePipe
  ],
  template: `
    <section class="page-section">

      <div class="section-heading">
        <div>
          <h2>Explore Our Perfumes</h2>
          <p>Find your next great read.</p>
        </div>

        <input
          type="text"
          placeholder="Search perfumes..."
          [value]="searchText"
          (input)="searchText = $any($event.target).value"
          class="search-input"
        />
      </div>

      <div class="product-grid">

        @for (product of filteredProducts; track product.id) {

          <div class="product-card">

            <div class="perfume-cover">
              <span>PERFUME</span>
            </div>

            <div class="product-info">

              <h3>{{ product.productName }}</h3>

              <p>
                {{ product.category | categoryUppercase }}
              </p>

              <h3 class="price">
                {{ product.price | currency:'INR':'symbol':'1.2-2' }}
              </h3>

              <p>Available: {{ product.quantity }}</p>

              @if (isAdmin) {

                <div class="admin-actions">

                  <button
                    [routerLink]="['/admin/products/edit', product.id]">
                    Edit
                  </button>

                  <button class="delete-btn"
                    (click)="deleteProduct(product.id!)">
                    Delete
                  </button>

                </div>

              } @else {

                <button
                  class="primary-btn"
                  [disabled]="product.quantity <= 0"
                  (click)="addToCart(product)">
                  Add to Cart
                </button>

              }

            </div>
          </div>

        } @empty {

          <p>No perfumes found.</p>

        }

      </div>
    </section>
  `
})
export class ProductListComponent {

  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private userService = inject(UserService);

  products: Product[] = [];
  searchText = '';

  get isAdmin(): boolean {
    return this.userService.isAdmin();
  }

  get filteredProducts(): Product[] {
    return this.products.filter(product =>
      product.productName
        .toLowerCase()
        .includes(this.searchText.toLowerCase())
    );
  }

  constructor() {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: data => this.products = data,
      error: () => alert('Unable to load perfumes.')
    });
  }

  addToCart(product: Product): void {
    if (product.quantity <= 0) return;

    this.cartService.addToCart(product);
    alert('Perfume added to cart!');
  }

  deleteProduct(id: number): void {

    if (!confirm('Are you sure you want to delete this perfume?')) {
      return;
    }

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        alert('Perfume deleted successfully!');
        this.loadProducts();
      },
      error: () => alert('Unable to delete perfume.')
    });
  }
}


// 5. PRODUCT FORM COMPONENT

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="form-container">

      <h2>{{ editMode ? 'Update Perfume' : 'Add New Perfume' }}</h2>

      <form [formGroup]="productForm" (ngSubmit)="saveProduct()">

        <label>Perfume Name</label>
        <input
          formControlName="productName"
          placeholder="Enter perfume name"
        />

        @if (productForm.controls.productName.touched &&
             productForm.controls.productName.invalid) {
          <small class="error">Perfume name is required.</small>
        }

        <label>Category</label>
        <input
          formControlName="category"
          readonly
        />

        <label>Price (INR)</label>
        <input
          type="number"
          formControlName="price"
          placeholder="Enter price"
        />

        @if (productForm.controls.price.touched &&
             productForm.controls.price.invalid) {
          <small class="error">Price must be greater than zero.</small>
        }

        <label>Quantity</label>
        <input
          type="number"
          formControlName="quantity"
          placeholder="Enter quantity"
        />

        @if (productForm.controls.quantity.touched &&
             productForm.controls.quantity.invalid) {
          <small class="error">Quantity cannot be negative.</small>
        }

        <button type="submit" class="primary-btn"
          [disabled]="productForm.invalid">
          {{ editMode ? 'Update Perfume' : 'Add Perfume' }}
        </button>

        <a routerLink="/admin" class="cancel-link">Cancel</a>

      </form>

    </div>
  `
})
export class ProductFormComponent {

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  editMode = false;
  productId = 0;

  productForm = this.fb.group({
    productName: ['', Validators.required],
    category: ['Perfumes', Validators.required],
    price: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    quantity: [0, [
      Validators.required,
      Validators.min(0)
    ]]
  });

  constructor() {

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.editMode = true;
      this.productId = Number(id);

      this.productService.getProductById(this.productId)
        .subscribe(product => {
          this.productForm.patchValue(product);
        });
    }
  }

  saveProduct(): void {

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const product = this.productForm.getRawValue() as Product;

    const request = this.editMode
      ? this.productService.updateProduct(this.productId, product)
      : this.productService.addProduct(product);

    request.subscribe({

      next: () => {
        alert(this.editMode
          ? 'Perfume updated successfully!'
          : 'Perfume added successfully!'
        );

        this.router.navigate(['/admin']);
      },

      error: () => alert('Unable to save perfume.')
    });
  }
}


// 6. ADMIN DASHBOARD COMPONENT

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <section class="dashboard">

      <h2>Admin Dashboard</h2>
      <p>Welcome, Administrator!</p>

      <div class="stats-grid">

        <div class="stat-card">
          <h3>Total Perfumes</h3>
          <h1>{{ products.length }}</h1>
        </div>

        <div class="stat-card">
          <h3>Registered Users</h3>
          <h1>{{ users.length }}</h1>
        </div>

      </div>

      <div class="section-heading">
        <h2>Perfume Management</h2>

        <a routerLink="/admin/products/new"
           class="primary-btn">
          + Add New Perfume
        </a>
      </div>

      <div class="table-container">

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Perfume Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            @for (product of products; track product.id) {

              <tr>
                <td>{{ product.id }}</td>
                <td>{{ product.productName }}</td>
                <td>{{ product.category }}</td>
                <td>{{ product.price | currency:'INR' }}</td>
                <td>{{ product.quantity }}</td>

                <td>
                  <a
                    [routerLink]="['/admin/products/edit', product.id]"
                    class="edit-btn">
                    Edit
                  </a>

                  <button
                    class="delete-btn"
                    (click)="deletePerfume(product.id!)">
                    Delete
                  </button>
                </td>
              </tr>

            } @empty {
              <tr>
                <td colspan="6">No perfumes available.</td>
              </tr>
            }

          </tbody>
        </table>

      </div>

    </section>
  `
})
export class AdminDashboardComponent {

  private productService = inject(ProductService);
  private userService = inject(UserService);

  products: Product[] = [];
  users: any[] = [];

  constructor() {
    this.loadData();
  }

  loadData(): void {

    this.productService.getProducts().subscribe({
      next: data => this.products = data
    });

    this.userService.getAllUsers().subscribe({
      next: data => this.users = data
    });
  }

  deletePerfume(id: number): void {

    if (!confirm('Delete this perfume?')) return;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        alert('Perfume deleted!');
        this.loadData();
      },
      error: () => alert('Delete failed.')
    });
  }
}


// 7. USER DASHBOARD COMPONENT

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <section class="dashboard">

      <h2>Welcome to Your Perfume Store Dashboard!</h2>

      @switch (userService.getCurrentUser()?.role) {

        @case ('ADMIN') {
          <p>Administrator account.</p>
        }

        @case ('USER') {
          <p>Welcome! Explore perfumes and find your signature scent.</p>
        }

        @default {
          <p>Please login to continue.</p>
        }
      }

      <div class="section-heading">
        <h2>Available Perfumes</h2>

        <a routerLink="/products" class="primary-btn">
          View All Perfumes
        </a>
      </div>

      <div class="product-grid">

        @for (product of products; track product.id) {

          <div class="product-card">

            <div class="perfume-cover">
              <span>PERFUME</span>
            </div>

            <div class="product-info">
              <h3>{{ product.productName }}</h3>
              <p>{{ product.category }}</p>

              <h3 class="price">
                {{ product.price | currency:'INR' }}
              </h3>

              <button class="primary-btn"
                [disabled]="product.quantity <= 0"
                (click)="addPerfume(product)">
                Add to Cart
              </button>
            </div>

          </div>

        } @empty {
          <p>No perfumes available.</p>
        }

      </div>

      <a routerLink="/cart" class="primary-btn">
        View Shopping Cart
      </a>

    </section>
  `
})
export class UserDashboardComponent {

  private productService = inject(ProductService);
  private cartService = inject(CartService);

  userService = inject(UserService);

  products: Product[] = [];

  constructor() {

    this.productService.getProducts().subscribe({
      next: data => this.products = data
    });

  }

  addPerfume(product: Product): void {
    if (product.quantity <= 0) return;

    this.cartService.addToCart(product);
    alert('Perfume added to cart!');
  }
}


// 8. CART COMPONENT

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  template: `
    <section class="dashboard">

      <h2>My Shopping Cart</h2>

      @if (cartService.cartItems().length > 0) {

        <div class="table-container">

          <table>
            <thead>
              <tr>
                <th>Perfume</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              @for (item of cartService.cartItems();
                    track item.product.id) {

                <tr>
                  <td>{{ item.product.productName }}</td>

                  <td>
                    {{ item.product.price | currency:'INR' }}
                  </td>

                  <td>{{ item.quantity }}</td>

                  <td>
                    {{ item.product.price * item.quantity
                       | currency:'INR' }}
                  </td>

                  <td>
                    <button class="delete-btn"
                      (click)="remove(item.product.id!)">
                      Remove
                    </button>
                  </td>
                </tr>

              }

            </tbody>
          </table>

        </div>

        <div class="cart-total">
          <h3>
            Total Items: {{ cartService.totalItems() }}
          </h3>

          <h2>
            Total Amount:
            {{ cartService.totalAmount() | currency:'INR' }}
          </h2>

          <button class="primary-btn"
            (click)="checkout()">
            Place Order
          </button>

          <button class="delete-btn"
            (click)="cartService.clearCart()">
            Clear Cart
          </button>
        </div>

      } @else {

        <div class="empty-cart">
          <h3>Your cart is empty!</h3>
          <p>Add some perfumes to start shopping.</p>

          <a routerLink="/products" class="primary-btn">
            Browse Perfumes
          </a>
        </div>

      }

    </section>
  `
})
export class CartComponent {

  cartService = inject(CartService);

  remove(id: number): void {
    this.cartService.removeFromCart(id);
  }

  checkout(): void {

    alert('Order placed successfully!');

    this.cartService.clearCart();
  }
}
