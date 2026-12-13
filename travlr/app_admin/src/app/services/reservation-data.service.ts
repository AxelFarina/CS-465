import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Reservation } from '../models/reservation';

@Injectable({
  providedIn: 'root'
})
export class ReservationDataService {

  constructor(private http: HttpClient) {}

  url = 'http://localhost:3000/api/reservations';

  // An administrator gets the reservations of every customer
  getReservations() : Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.url);
  }

  cancelReservation(id: string) : Observable<Reservation> {
    return this.http.delete<Reservation>(this.url + '/' + id);
  }
}
