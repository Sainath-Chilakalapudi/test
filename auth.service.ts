import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';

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
          return true;
        }
        return false;
      })
    );
  }

  // Sign up new user
  signUp(userData: { username: string; phone_no: string; email: string; password: string }): Observable<boolean> {
    return this.http.get<User[]>('http://localhost:3000/users').pipe(
      map(users => {
        const existingUser = users.find((u: User) => u.phone_no === userData.phone_no || u.email === userData.email);
        if (existingUser) {
          return false; // User already exists
        }

        // Create new user
        const newUser: User = {
          id: users.length + 1,
          ...userData
        };

        // In a real app, you'd POST to backend. Here we just simulate.
        // For demo purposes, we'll assume signup succeeds and set current user
        this.currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));

        return true;
      })
    );
  }

  // Sign out
  signOut(): void {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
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
