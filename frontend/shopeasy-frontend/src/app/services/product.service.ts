import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);
  private userService = inject(UserService);

  private apiUrl = 'http://localhost:8080/api/products';

  private getHeaders(): HttpHeaders {
    const user = this.userService.getCurrentUser();

    return new HttpHeaders({
      'X-User-Role': user?.role || 'USER',
      'X-User-Email': user?.email || ''
    });
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(
      `${this.apiUrl}/${id}`
    );
  }

  addProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(
      this.apiUrl,
      product,
      { headers: this.getHeaders() }
    );
  }

  updateProduct(
    id: number,
    product: Product
  ): Observable<Product> {
    return this.http.put<Product>(
      `${this.apiUrl}/${id}`,
      product,
      { headers: this.getHeaders() }
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}
