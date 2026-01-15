
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';
  showPassword = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/)
      ]]
    });
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';
    if (this.loginForm.invalid) {
      return;
    }
    this.loading = true;
    const { email, password } = this.loginForm.value;
    this.authService.login(email, password).subscribe({
      next: (res) => {
        // Save token/session as needed
        localStorage.setItem('token', res.token);
        if (res.username) {
          localStorage.setItem('username', res.username);
        } else if (res.name) {
          localStorage.setItem('username', res.name);
        } else if (res.email) {
          localStorage.setItem('username', res.email);
        }
        this.router.navigate(['/home']); // Redirect to home page
      },
      error: (err) => {
        if (err === 'Email is not registered') {
          this.errorMessage = 'Email is not registered';
        } else if (err === 'Incorrect password') {
          this.errorMessage = 'Incorrect password';
        } else if (err === 'Please enter a valid email address') {
          this.errorMessage = 'Please enter a valid email address';
        } else {
          this.errorMessage = err;
        }
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
