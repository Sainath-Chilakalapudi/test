import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth',
  imports: [
    FormsModule,
    CommonModule
  ],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent implements OnInit {
  mode: string = 'signin';
  errorMessage: string = '';

  // Form model properties
  username: string = '';
  phone: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe(data => {
      this.mode = data['mode'];
    });
  }

  onSubmit(form: any): void {
    if (form.valid) {
      this.errorMessage = '';
      if (this.mode === 'signin') {
        this.signIn();
      } else {
        this.signUp();
      }
    }
  }

  signIn(): void {
    console.log('AuthComponent signIn called with phone:', this.phone, 'password:', this.password);
    this.authService.signIn(this.phone, this.password).subscribe(success => {
      console.log('AuthComponent signIn result:', success);
      if (success) {
        this.router.navigate(['/home']);
      } else {
        this.errorMessage = 'Invalid phone number or password';
      }
    });
  }

  signUp(): void {
    this.authService.signUp({
      username: this.username,
      phone_no: this.phone,
      email: this.email,
      password: this.password
    }).subscribe(success => {
      if (success) {
        this.router.navigate(['/home']);
      } else {
        this.errorMessage = 'User with this phone or email already exists';
      }
    });
  }

  toggleMode(): void {
    this.mode = this.mode === 'signin' ? 'signup' : 'signin';
    this.router.navigate([this.mode]);
  }

  passwordsMatch(): boolean {
    return this.password === this.confirmPassword;
  }
}
