
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';
    if (this.forgotForm.invalid) {
      return;
    }
    this.loading = true;
    const { email } = this.forgotForm.value;
    this.authService.forgotPassword(email).subscribe({
      next: (res) => {
        // Jika response adalah string, tampilkan sebagai pesan sukses
        if (typeof res === 'string') {
          this.successMessage = res;
        } else if (res && res.message) {
          this.successMessage = res.message;
        } else {
          this.successMessage = 'We\'ve sent a password reset link to your email.';
        }
        this.errorMessage = '';
        this.loading = false;
      },
      error: (err) => {
        if (err === 'Email not found') {
          this.errorMessage = 'Email not found';
        } else if (err === 'Please enter a valid email address') {
          this.errorMessage = 'Please enter a valid email address';
        } else {
          this.errorMessage = err;
        }
        this.loading = false;
      }
    });
  }
}
