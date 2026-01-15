import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css']
})

export class MyBookingsComponent implements OnInit {
  bookings: any[] = [];
  loading = true;
  error = '';
  payingId: number | null = null;

  constructor(private bookingService: BookingService, private authService: AuthService, private router: Router) {}
    viewDetail(booking: any) {
      if (!booking || !booking.bookingId) return;
      this.router.navigate(['/order-detail', booking.bookingId]);
    }
  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }

  ngOnInit(): void {
    this.fetchBookings();
  }

  fetchBookings() {
    this.loading = true;
    this.error = '';
    this.bookingService.getMyBookings().subscribe({
      next: (res: any) => {
        this.bookings = res && res.data ? res.data : [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load bookings.';
        this.loading = false;
      }
    });
  }

  payBooking(booking: any) {
    if (!booking || !booking.bookingId) return;
    this.payingId = booking.bookingId;
    this.bookingService.payBooking(booking.bookingId).subscribe({
      next: () => {
        this.payingId = null;
        this.fetchBookings();
      },
      error: () => {
        this.payingId = null;
        alert('Failed to confirm payment.');
      }
    });
  }
}