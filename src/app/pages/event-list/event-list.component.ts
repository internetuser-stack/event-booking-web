
import { Component, OnInit } from '@angular/core';
import { EventService, EventModel } from '../../services/event.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

interface EventListResponse {
  success: boolean;
  message: string;
  errorCode: string;
  data: EventModel[];
}

@Component({
  selector: 'app-event-list',
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.css']
})
export class EventListComponent implements OnInit {
  events: (EventModel & { originalQuota?: number; imageUrl?: string; type?: string })[] = [];
  filteredEvents: (EventModel & { originalQuota?: number; imageUrl?: string; type?: string })[] = [];
  categories: string[] = [];
  selectedCategory: string = '';
  searchTerm: string = '';
  loading = false;
  error = '';

  constructor(private eventService: EventService, private authService: AuthService, private router: Router) {}
  goToMyBookings() {
    this.router.navigate(['/my-bookings']);
  }

  ngOnInit(): void {
    this.fetchEvents();
  }

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }

  // Map backend category enums to user-friendly display names
  formatCategory(cat: string): string {
    if (!cat) return '';
    const map: { [key: string]: string } = {
      'SPORTS': 'Sports',
      'MUSIC': 'Music',
      'FAMILY': 'Family',
      'ARTS_THEATRE': 'Arts & Theatre',
      'FESTIVALS': 'Festivals',
      'COMEDY': 'Comedy',
    };
    return map[cat] || cat.charAt(0) + cat.slice(1).toLowerCase().replace(/_/g, ' ');
  }

  fetchEvents(): void {
    this.loading = true;
    this.error = '';
    this.eventService.getAllEvents().subscribe({
      next: (data: any) => {
        const eventsArr = Array.isArray(data)
          ? data
          : (data && Array.isArray((data as EventListResponse).data) ? (data as EventListResponse).data : []);
        this.events = eventsArr.map((e: any, i: number) => ({
          id: e.eventId,
          name: e.title,
          description: e.shortSummary,
          imageUrl: e.imageUrl,
          type: e.eventType === 'OFFLINE' ? 'On-site' : 'Online',
          category: e.category,
          date: e.date,
          time: e.time,
          // For online events, use platform as location; for offline, use venue/address
          location: e.eventType === 'OFFLINE'
            ? (e.location ? (e.location.venueName || e.location.address || '[object Object]') : '')
            : (e.onlineEvent && e.onlineEvent.platform ? e.onlineEvent.platform : ''),
          price: e.price,
          quota: e.remainingCapacity,
          originalQuota: e.totalCapacity
        }))
        // Sort by date ascending (earliest first)
        .sort((a, b) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return dateA - dateB;
        });
        this.loading = false;
        this.setCategories(this.events);
        this.applyFilters();
      },
      error: (err: any) => {
        this.error = 'Failed to load events. Please try again';
        this.loading = false;
      }
    });
  }

  setCategories(events: EventModel[]): void {
    const cats = new Set(events.map(e => e.category).filter(Boolean));
    this.categories = Array.from(cats);
  }

  selectCategory(cat: string): void {
    this.selectedCategory = cat;
    this.applyFilters();
  }

  onSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredEvents = this.events.filter(e => {
      // Hide events with quota <= 0
      if (e.quota === undefined || e.quota <= 0) return false;
      const matchesCategory = !this.selectedCategory || e.category === this.selectedCategory;
      const matchesSearch = !this.searchTerm || e.name.toLowerCase().includes(this.searchTerm.toLowerCase()) || (e.description && e.description.toLowerCase().includes(this.searchTerm.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }

}
