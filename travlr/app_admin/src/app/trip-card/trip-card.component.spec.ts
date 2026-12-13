import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { TripCardComponent } from './trip-card.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';
import { mockToken } from '../data/mock-token';

// Renders one card from the mock trip data
describe('TripCardComponent', () => {
  let component: TripCardComponent;
  let fixture: ComponentFixture<TripCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripCardComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(TripCardComponent);
    component = fixture.componentInstance;
    component.trip = trips[0];
  });

  afterEach(() => localStorage.clear());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the mock trip name, resort, price, and image', () => {
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.card-header')?.textContent).toContain('Gale Reef');
    expect(el.textContent).toContain('Emerald Bay, 3 stars');
    expect(el.textContent).toContain('$799.00 per person');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('assets/images/reef1.jpg');
  });

  it('hides the Edit and Delete buttons when logged out', () => {
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('button').length).toBe(0);
  });

  it('shows the Edit and Delete buttons when logged in', () => {
    localStorage.setItem('travlr-token', mockToken());
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Edit Trip');
    expect(el.textContent).toContain('Delete Trip');
  });

  it('deletes the trip and tells the listing when Delete Trip is pressed', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const deleteTrip = vi.spyOn(TestBed.inject(TripDataService), 'deleteTrip').mockReturnValue(of(trips[0] as any));
    let deleted = '';
    component.tripDeleted.subscribe(code => deleted = code);
    localStorage.setItem('travlr-token', mockToken());
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.btn-danger')!.click();
    expect(deleteTrip).toHaveBeenCalledWith('GALR210214');
    expect(deleted).toBe('GALR210214');
  });

  it('stashes the trip code and opens the edit form when Edit Trip is pressed', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    localStorage.setItem('travlr-token', mockToken());
    fixture.detectChanges();
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    buttons[0].click();
    expect(localStorage.getItem('tripCode')).toBe('GALR210214');
    expect(navigate).toHaveBeenCalledWith(['edit-trip']);
  });

  it('shows why a trip could not be deleted', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(TestBed.inject(TripDataService), 'deleteTrip').mockReturnValue(
      throwError(() => ({ status: 409, error: { message: 'Trip GALR210214 has reservations' } })));
    component.deleteTrip(component.trip);
    expect(component.formError).toBe('Trip GALR210214 has reservations');
  });
});
