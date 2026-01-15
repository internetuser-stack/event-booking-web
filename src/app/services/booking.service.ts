import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private apiUrl = '/api/v1/bookings';

  constructor(private http: HttpClient) {}

  getMyBookings(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/me`);
  }

  createBooking(payload: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, payload);
  }

  payBooking(bookingId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${bookingId}/pay`, {});
  }

  cancelBooking(bookingId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${bookingId}/cancel`, {});
  }
  getBookingDetail(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

}
