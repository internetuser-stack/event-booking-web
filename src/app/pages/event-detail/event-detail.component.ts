import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.css']
})
export class EventDetailComponent implements OnInit {
  event: any = null;
  loading = true;
  error = '';
  almostSoldOut = false;

  bookingLoading = false;
  bookingError = '';
  bookingSuccess = false;

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private bookingService: BookingService,
    private router: Router
  ) {}
  bookNow() {
    if (!this.canBook || !this.event) return;
    this.bookingLoading = true;
    this.bookingError = '';
    this.bookingSuccess = false;
    const payload = {
      eventId: this.event.id,
      tickets: this.event.tickets
        .filter((t: any) => t.quantity > 0)
        .map((t: any) => ({ ticketId: t.id || t.ticketId, quantity: t.quantity }))
    };
    this.bookingService.createBooking(payload).subscribe({
      next: () => {
        this.bookingLoading = false;
        this.bookingSuccess = true;
        // Redirect ke My Bookings setelah sukses (atau bisa tampilkan pesan dulu)
        this.router.navigate(['/my-bookings']);
      },
      error: (err) => {
        this.bookingLoading = false;
        this.bookingError = err?.error?.message || 'Failed to create booking.';
      }
    });
  }

  ngOnInit(): void {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (eventId) {
      this.eventService.getEventDetail(eventId).subscribe({
        next: (res: any) => {
          // Unwrap .data from BaseResponse
          const data = res && res.data ? res.data : null;
          if (!data) {
            this.error = 'Event not found.';
            this.loading = false;
            return;
          }
          this.event = this.mapEventDetail(data, eventId);
          this.loading = false;
          // Show warning if quota <= 10% of total
          if (this.event && this.event.quota !== undefined && this.event.originalQuota) {
            this.almostSoldOut = this.event.quota / this.event.originalQuota <= 0.1;
          }
        },
        error: () => {
          this.error = 'Failed to load event details.';
          this.loading = false;
        }
      });
    } else {
      this.error = 'Event not found.';
      this.loading = false;
    }
  }


  mapEventDetail(e: any, fallbackId?: string | number) {
    // Map backend fields to frontend fields (EventDetailResponse)
    const tickets = (e.tickets || []).map((t: any) => ({
      ticketId: t.ticketId || t.id, // simpan id asli dari backend
      ticketName: t.ticketName,
      price: t.price,
      available: t.quantity,
      quantity: 0 // for user selection
    }));
    return {
      id: e.eventId || fallbackId,
      name: e.title,
      description: e.description,
      shortSummary: e.shortSummary,
      imageUrl: e.imageUrl,
      type: e.eventType === 'OFFLINE' ? 'On-site' : 'Online',
      category: e.category,
      date: e.date,
      time: e.time,
      location: e.eventType === 'OFFLINE'
        ? (e.location ? (e.location.venueName || e.location.address || '[object Object]') : '')
        : (e.onlineEvent && e.onlineEvent.platform ? e.onlineEvent.platform : ''),
      tickets,
      quota: e.remainingCapacity,
      originalQuota: e.totalCapacity
    };
  }

  increment(ticket: any) {
    const total = this.event.tickets.reduce((sum: number, t: any) => sum + (t.quantity || 0), 0);
    if (total >= 10) {
      this.bookingError = 'Maximum 10 tickets per transaction.';
      return;
    }
    this.bookingError = '';
    ticket.quantity = (typeof ticket.quantity === 'number' ? ticket.quantity : 0) + 1;
  }

  decrement(ticket: any) {
    if ((ticket.quantity || 0) > 0) ticket.quantity--;
  }

  formatCategory(cat: string): string {
    if (!cat) return '';
    const map: { [key: string]: string } = {
      'SPORTS': 'Sports',
      'MUSIC': 'Music',
      'FAMILY': 'Family',
      'ARTS_THEATRE': 'Arts & Theatre',
      'FESTIVALS': 'Festivals',
      'COMEDY': 'Comedy',
      'CONFERENCE': "Conference",
      'WORKSHOP': "Workshop",
      'EXHIBITION': "Exhibition",
      'SEMINAR': "Seminar",
      'COMPETITION': "Competition"
    };
    return map[cat] || cat.charAt(0) + cat.slice(1).toLowerCase().replace(/_/g, ' ');
  }

  get canBook(): boolean {
    if (!this.event || !this.event.tickets) return false;
    const total = this.event.tickets.reduce((sum: number, t: any) => sum + (t.quantity || 0), 0);
    return total > 0 && total <= 10;
  }
}
