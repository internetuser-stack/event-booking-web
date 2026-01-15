
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  signupForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';
  successMessage = '';
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.signupForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      userName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{10,}$/)]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.mustMatch('password', 'confirmPassword') });
  }

  mustMatch(password: string, confirmPassword: string) {
    return (formGroup: AbstractControl) => {
      const pass = formGroup.get(password);
      const confirm = formGroup.get(confirmPassword);
      if (pass && confirm && pass.value !== confirm.value) {
        confirm.setErrors({ ...confirm.errors, mustMatch: true });
      } else {
        if (confirm?.errors && confirm.errors['mustMatch']) {
          const errors = { ...confirm.errors };
          delete errors['mustMatch'];
          if (Object.keys(errors).length === 0) confirm.setErrors(null);
          else confirm.setErrors(errors);
        }
      }
    };
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';
    if (this.signupForm.invalid) {
      return;
    }
    this.loading = true;
    const { firstName, lastName, userName, email, phoneNumber, password, confirmPassword } = this.signupForm.value;
    this.authService.register({ firstName, lastName, userName, email, phoneNumber, password, confirmPassword }).subscribe({
      next: (res) => {
        this.successMessage = 'Account created successfully! Please login.';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        if (err === 'Email already exists') {
          this.errorMessage = 'Email already exists';
        } else if (err === 'Please enter a valid email address') {
          this.errorMessage = 'Please enter a valid email address';
        } else if (err === 'Password must be at least 8 characters and contain both letters and numbers') {
          this.errorMessage = err;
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
