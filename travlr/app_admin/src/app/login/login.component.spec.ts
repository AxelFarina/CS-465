import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { LoginComponent } from './login.component';
import { AuthenticationService } from '../services/authentication.service';

// Runs the login form against a mock authentication service
describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  const mockAuth = { login: vi.fn(), logout: vi.fn(), isLoggedIn: vi.fn() };

  beforeEach(async () => {
    mockAuth.login.mockReset();
    mockAuth.logout.mockReset();
    mockAuth.isLoggedIn.mockReturnValue(true);
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthenticationService, useValue: mockAuth }]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('asks for every field and does not call the API', () => {
    component.credentials = { email: 'mock@travlr.test', password: '' };
    component.onLoginSubmit();
    expect(component.formError).toContain('All fields are required');
    expect(mockAuth.login).not.toHaveBeenCalled();
  });

  it('sends what the user typed when Sign In is pressed', async () => {
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    mockAuth.login.mockReturnValue(of({ token: 'a.b.c' }));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    for (const [id, value] of [['#email', 'mock@travlr.test'], ['#password', 'MockPass1']]) {
      const input = el.querySelector<HTMLInputElement>(id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    expect(mockAuth.login).toHaveBeenCalledWith('mock@travlr.test', 'MockPass1');
  });

  it('goes to the trip list after a good login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    mockAuth.login.mockReturnValue(of({ token: 'a.b.c' }));
    component.credentials = { email: 'mock@travlr.test', password: 'MockPass1' };
    component.onLoginSubmit();
    expect(mockAuth.login).toHaveBeenCalledWith('mock@travlr.test', 'MockPass1');
    expect(navigate).toHaveBeenCalledWith(['']);
  });

  it('turns away a customer account', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    mockAuth.login.mockReturnValue(of({ token: 'a.b.c' }));
    mockAuth.isLoggedIn.mockReturnValue(false);
    component.credentials = { email: 'customer@travlr.test', password: 'MockPass1' };
    component.onLoginSubmit();
    expect(component.formError).toContain('not an administrator');
    expect(mockAuth.logout).toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('stays on the page with a message after a bad login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    mockAuth.login.mockReturnValue(throwError(() => ({ status: 401, message: 'Unauthorized' })));
    component.credentials = { email: 'mock@travlr.test', password: 'WrongPass1' };
    component.onLoginSubmit();
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.alert')?.textContent)
      .toContain('Incorrect email or password');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('says so when the API does not answer', () => {
    mockAuth.login.mockReturnValue(throwError(() => ({ status: 0, message: 'Failed to fetch' })));
    component.credentials = { email: 'mock@travlr.test', password: 'MockPass1' };
    component.onLoginSubmit();
    expect(component.formError).toContain('not available');
  });
});
