import { Routes } from '@angular/router';
import { AddTripComponent } from './add-trip/add-trip.component';
import { TripListingComponent } from './trip-listing/trip-listing.component';
import { EditTripComponent } from './edit-trip/edit-trip.component';
import { ReservationsComponent } from './reservations/reservations.component';
import { CustomersComponent } from './customers/customers.component';
import { LoginComponent } from './login/login.component';
import { authGuard } from './utils/auth.guard';

export const routes: Routes = [
    { path: 'add-trip', component: AddTripComponent, canActivate: [authGuard] },
    { path: 'edit-trip', component: EditTripComponent, canActivate: [authGuard] },
    { path: 'reservations', component: ReservationsComponent, canActivate: [authGuard] },
    { path: 'customers', component: CustomersComponent, canActivate: [authGuard] },
    { path: 'login', component: LoginComponent },
    { path: '', component: TripListingComponent, pathMatch: 'full', canActivate: [authGuard] },
    { path: '**', redirectTo: '' }
];
