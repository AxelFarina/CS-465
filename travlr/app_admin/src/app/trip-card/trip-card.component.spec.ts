import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { TripCardComponent } from './trip-card.component';
import { trips } from '../data/trips';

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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the mock trip name, resort, price, and image', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.card-header')?.textContent).toContain('Gale Reef');
    expect(el.textContent).toContain('Emerald Bay, 3 stars');
    expect(el.textContent).toContain('$799.00 per person');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('assets/images/reef1.jpg');
  });

  it('stashes the trip code when Edit Trip is pressed', () => {
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    buttons[0].click();
    expect(localStorage.getItem('tripCode')).toBe('GALR210214');
  });
});
