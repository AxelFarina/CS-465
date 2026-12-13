import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  public formError: string = '';

  credentials = {
    email: '',
    password: ''
  }

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {
    // The interceptor sends the user here when the API refuses the token
    if (this.route.snapshot.queryParamMap.has('expired')) {
      this.formError = 'Your login has expired, please log in again';
    }
  }

  public onLoginSubmit(): void {
    this.formError = '';
    if (!this.credentials.email || !this.credentials.password) {
      this.formError = 'All fields are required, please try again';
    } else {
      this.doLogin();
    }
  }

  private doLogin(): void {
    // Go to the trip list when the API returns a token,
    // or stay on this page and say what went wrong
    this.authenticationService.login(this.credentials.email, this.credentials.password)
      .subscribe({
        next: () => {
          // Customers have accounts too, but this site is for administrators
          if (!this.authenticationService.isLoggedIn()) {
            this.authenticationService.logout();
            this.formError = 'This account is not an administrator';
            return;
          }
          this.router.navigate(['']);
        },
        error: (error: any) => {
          console.log('Error: ' + error.message);
          // Status 0 means the API did not answer at all
          this.formError = (error.status === 0 || error.status >= 500)
            ? 'The login service is not available, please try again later'
            : 'Incorrect email or password, please try again';
        }
      });
  }
}
