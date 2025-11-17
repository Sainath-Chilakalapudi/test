import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, of } from 'rxjs';

export interface User {
  id: number;
  username: string;
  phone_no: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser: User | null = null;

  constructor(private http: HttpClient) {}

  // Sign in with phone and password
  signIn(phone: string, password: string): Observable<boolean> {
    return this.http.get<User[]>('http://localhost:3000/users').pipe(
      map(users => {
        const user = users.find((u: User) => u.phone_no === phone && u.password === password);
        if (user) {
          this.currentUser = user;
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.generateSessionToken();
          return true;
        }
        return false;
      })
    );
  }

  // Sign up new user
  signUp(userData: { username: string; phone_no: string; email: string; password: string }): Observable<boolean> {
    return this.http.get<User[]>('http://localhost:3000/users').pipe(
      switchMap(users => {
        const existingUser = users.find((u: User) => u.phone_no === userData.phone_no || u.email === userData.email);
        if (existingUser) {
          return of(false); // User already exists
        }

        // Create new user (json-server will assign ID)
        const newUser: Omit<User, 'id'> = {
          ...userData
        };

        // POST to add new user
        return this.http.post<User>('http://localhost:3000/users', newUser).pipe(
          map(addedUser => {
            this.currentUser = addedUser;
            localStorage.setItem('currentUser', JSON.stringify(addedUser));
            this.generateSessionToken();
            return true;
          })
        );
      })
    );
  }

  // Sign out
  signOut(): void {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('sessionToken');
  }

  // Generate session token
  private generateSessionToken(): void {
    const token = Math.random().toString(36).substring(2);
    localStorage.setItem('sessionToken', token);
  }

  // Get session token
  getSessionToken(): string | null {
    return localStorage.getItem('sessionToken');
  }

  // Get current user
  getCurrentUser(): User | null {
    if (!this.currentUser) {
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        this.currentUser = JSON.parse(stored);
      }
    }
    return this.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}
