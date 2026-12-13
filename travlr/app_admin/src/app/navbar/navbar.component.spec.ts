import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { NavbarComponent } from './navbar.component';
import { mockToken } from '../data/mock-token';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    el = fixture.nativeElement;
  });

  afterEach(() => localStorage.clear());

  it('shows Log In when logged out', () => {
    fixture.detectChanges();
    expect(el.textContent).toContain('Log In');
    expect(el.textContent).not.toContain('Log Out');
    expect(el.querySelector('.navbar-end a')?.getAttribute('href')).toBe('/login');
  });

  it('shows Log Out when logged in, and clicking it removes the token', () => {
    localStorage.setItem('travlr-token', mockToken());
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Log In');
    el.querySelector<HTMLElement>('.navbar-end a')?.click();
    expect(localStorage.getItem('travlr-token')).toBeNull();
  });
});
