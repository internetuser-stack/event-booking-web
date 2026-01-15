import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EventModel {
  id: number;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  price: number;
  quota: number;
  category: string;
  imageUrl?: string;
  type?: string;
}

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private baseUrl = 'http://localhost:8899/api/v1/events'; // Adjust as needed

  constructor(private http: HttpClient) {}

  getAllEvents(): Observable<EventModel[]> {
    return this.http.get<EventModel[]>(`${this.baseUrl}`);
  }

  getEventsByCategory(category: string): Observable<EventModel[]> {
    const params = new HttpParams().set('category', category);
    return this.http.get<EventModel[]>(`${this.baseUrl}/category`, { params });
  }

  getEventDetail(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }
}
