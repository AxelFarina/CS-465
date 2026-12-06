import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';

import { TripListingComponent } from './trip-listing.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';

// Feeds the listing the mock trips instead of calling the Express API
describe('TripListingComponent', () => {
  let component: TripListingComponent;
  let fixture: ComponentFixture<TripListingComponent>;
  const mockService = { getTrips: () => of(trips), deleteTrip: () => of(trips[0]) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripListingComponent],
      providers: [provideRouter([]), provideHttpClient()]
    })
    .overrideComponent(TripListingComponent, {
      set: { providers: [{ provide: TripDataService, useValue: mockService }] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(TripListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders one trip card per mock trip', () => {
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-trip-card');
    expect(cards.length).toBe(3);
    expect(component.message).toBe('There are 3 trips available.');
  });

  it('shows the Add Trip button', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Add Trip');
  });
});
