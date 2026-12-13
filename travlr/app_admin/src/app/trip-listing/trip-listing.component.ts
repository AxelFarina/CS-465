import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TripCardComponent } from '../trip-card/trip-card.component';

import { TripDataService } from '../services/trip-data.service';
import { AuthenticationService } from '../services/authentication.service';
import { Trip } from '../models/trip';
import { categories } from '../data/trip-options';
import { errorMessage } from '../utils/error-message';

import { Router } from '@angular/router';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, FormsModule, TripCardComponent],
  templateUrl: './trip-listing.component.html',
  styleUrl: './trip-listing.component.css',
  providers: [TripDataService]
})

export class TripListingComponent implements OnInit {

  trips: Trip[] = [];
  message: string = '';
  formError: string = '';

  // The search box and the category tabs
  tabs = ['All', ...categories];
  tab: string = 'All';
  searchText: string = '';

  constructor(
    private tripDataService: TripDataService,
    private router: Router,
    private authenticationService: AuthenticationService
    ) {
    console.log('trip-listing constructor');
  }

  // The Add Trip button only shows when this is true
  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  public addTrip(): void {
    this.router.navigate(['add-trip']);
  }

  // The trips that match the search box
  public found(): Trip[] {
    const text = this.searchText.trim().toLowerCase();
    return this.trips.filter(trip =>
      [trip.code, trip.name, trip.location, trip.resort].join(' ').toLowerCase().includes(text));
  }

  // The trips for one tab, out of the ones that match the search box
  public inTab(tab: string): Trip[] {
    return this.found().filter(trip => tab === 'All' || trip.category === tab);
  }

  // Public so the trip-card can ask for a fresh list after a delete
  public getStuff(): void {
    this.tripDataService.getTrips()
      .subscribe({
        next: (value: any) => {
          this.trips = value;
          if(value.length > 0)
          {
            this.message = 'There are ' + value.length + ' trips available.';
          }
          else{
            this.message = 'There were no trips retrieved from the database';
          }
          console.log(this.message);
        },
        error: (error: any) => {
          console.log('Error: ' + error.message);
          this.formError = errorMessage(error);
        }
      })
  }

  ngOnInit(): void {
    console.log('ngOnInit');
    this.getStuff();
  }
}
