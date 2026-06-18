import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError } from 'rxjs';

export interface OtpResponse {
  success: boolean;
  message: string;
  demoOtp?: string;
}

export interface BookingPayload {
  email: string;
  name: string;
  carId: string;
  carName: string;
  variant: string;
  showroom: string;
  date: string;
  timeSlot: string;
}

export interface BookingResponse {
  success: boolean;
  booking?: {
    id: string;
    carId: string;
    carName: string;
    variant: string;
    showroom: string;
    date: string;
    timeSlot: string;
    qrcode: string;
  };
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = '/api';

  constructor(private http: HttpClient) {}

  sendOtp(email: string): Observable<OtpResponse> {
    return this.http.post<OtpResponse>(`${this.base}/auth/send-otp`, { email }).pipe(
      catchError(() => of({ success: true, message: 'OTP sent (offline demo)', demoOtp: '123456' }))
    );
  }

  verifyOtp(email: string, otp: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.base}/auth/verify-otp`, { email, otp }).pipe(
      catchError(() => of({ success: /^\d{6}$/.test(otp), message: 'Offline demo verification' }))
    );
  }

  createBooking(payload: BookingPayload): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${this.base}/bookings`, payload).pipe(
      catchError(() => of({ success: false, message: 'API unavailable — saved locally' }))
    );
  }

  getBookings(email: string): Observable<{ bookings: BookingResponse['booking'][] }> {
    return this.http.get<{ bookings: BookingResponse['booking'][] }>(`${this.base}/bookings/${encodeURIComponent(email)}`).pipe(
      catchError(() => of({ bookings: [] }))
    );
  }

  saveConfiguration(payload: {
    email: string;
    carId: string;
    carName: string;
    color: string;
    wheels: string;
    interior: string;
    accessoriesCount: number;
    totalPrice: number;
  }): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.base}/configurations`, payload).pipe(
      catchError(() => of({ success: false }))
    );
  }
}
