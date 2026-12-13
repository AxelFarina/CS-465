import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationDataService } from '../services/reservation-data.service';
import { Reservation } from '../models/reservation';
import { errorMessage } from '../utils/error-message';

// Lists every customer's reservations
@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reservations.component.html',
  styleUrl: './reservations.component.css'
})
export class ReservationsComponent implements OnInit {

  reservations: Reservation[] = [];
  loaded = false;
  formError: string = '';

  constructor(private reservationDataService: ReservationDataService) {}

  ngOnInit(): void {
    this.getStuff();
  }

  private getStuff(): void {
    this.reservationDataService.getReservations()
      .subscribe({
        next: (value: Reservation[]) => {
          this.reservations = value;
          this.loaded = true;
        },
        error: (error: any) => this.formError = errorMessage(error)
      });
  }

  public cancelReservation(reservation: Reservation): void {
    if (!confirm('Cancel the ' + reservation.trip?.name + ' reservation for ' + reservation.user?.name + '?')) {
      return;
    }
    this.formError = '';
    this.reservationDataService.cancelReservation(reservation._id)
      .subscribe({
        next: () => this.getStuff(),
        error: (error: any) => this.formError = errorMessage(error)
      });
  }
}
