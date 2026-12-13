import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { TripListingComponent } from './trip-listing.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';
import { mockToken } from '../data/mock-token';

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
  });

  afterEach(() => localStorage.clear());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders one trip card per mock trip', () => {
    fixture.detectChanges();
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-trip-card');
    expect(cards.length).toBe(3);
    expect(component.message).toBe('There are 3 trips available.');
  });

  it('hides the Add Trip button when logged out', () => {
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Add Trip');
  });

  it('shows the Add Trip button when logged in, and it opens the add form', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    localStorage.setItem('travlr-token', mockToken());
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.btn-info')!;
    expect(button.textContent).toContain('Add Trip');
    button.click();
    expect(navigate).toHaveBeenCalledWith(['add-trip']);
  });

  it('narrows the list with the search box and the category tabs', () => {
    fixture.detectChanges();
    component.searchText = 'mexico';
    expect(component.found().map(trip => trip.code)).toEqual(['CLAR210621']);
    component.searchText = '';
    expect(component.inTab('Diving').length).toBe(3);
    expect(component.inTab('Cruises').length).toBe(0);
  });
});
