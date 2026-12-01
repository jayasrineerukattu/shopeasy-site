import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User } from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/users';

  registerUser(user: any): Observable<User> {
    return this.http.post<User>(
      `${this.apiUrl}/register`,
      user
    );
  }

  loginUser(credentials: any): Observable<User> {
    return this.http.post<User>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(user => {
        localStorage.setItem(
          'currentUser',
          JSON.stringify(user)
        );
      })
    );
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  getCurrentUser(): User | null {
    const user = localStorage.getItem('currentUser');

    return user ? JSON.parse(user) : null;
  }

  isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'ADMIN';
  }

  logout(): void {
    localStorage.removeItem('currentUser');
  }
}
