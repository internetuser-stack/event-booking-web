  
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css']
})
export class OrderDetailComponent implements OnInit {
  booking: any = null;
  loading = true;
  error = '';
  paying = false;
  cancelling = false;

  constructor(private route: ActivatedRoute, private bookingService: BookingService) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.bookingService.getBookingDetail(+id).subscribe({
        next: (res: any) => {
          this.booking = res && res.data ? res.data : null;
          this.loading = false;
        },
        error: () => {
          this.error = 'Failed to load booking detail.';
          this.loading = false;
        }
      });
    }
  }

  payBooking() {
    if (!this.booking || !this.booking.bookingId) return;
    this.paying = true;
    this.bookingService.payBooking(this.booking.bookingId).subscribe({
      next: (res: any) => {
        this.paying = false;
        // Refresh detail after payment
        this.bookingService.getBookingDetail(this.booking.bookingId).subscribe({
          next: (r: any) => this.booking = r && r.data ? r.data : this.booking
        });
      },
      error: () => {
        this.paying = false;
        alert('Failed to confirm payment.');
      }
    });
  }

  cancelBooking() {
    if (!this.booking || !this.booking.bookingId) return;
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    this.cancelling = true;
    this.bookingService.cancelBooking(this.booking.bookingId).subscribe({
      next: (res: any) => {
        this.cancelling = false;
        // Refresh detail after cancel
        this.bookingService.getBookingDetail(this.booking.bookingId).subscribe({
          next: (r: any) => this.booking = r && r.data ? r.data : this.booking
        });
      },
      error: () => {
        this.cancelling = false;
        alert('Failed to cancel booking.');
      }
    });
  }

  goBack() {
    window.location.href = '/my-bookings';
  }
}
