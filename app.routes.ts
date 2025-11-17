import { Routes } from '@angular/router';
import { AuthComponent } from './auth/auth.component';
import { HomeComponent } from './home/home.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { SeatSelectionComponent } from './seat-selection/seat-selection.component';
import { PaymentComponent } from './payment/payment.component';
import { PaymentConfirmationComponent } from './payment-confirmation/payment-confirmation.component';
import { MyTicketsComponent } from './my-tickets/my-tickets.component';
import { AuthGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'signin', component: AuthComponent, data: { mode: 'signin' } },
  { path: 'signup', component: AuthComponent, data: { mode: 'signup' } },
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'schedule/:movieId', component: ScheduleComponent },
      { path: 'seat-selection', component: SeatSelectionComponent },
      { path: 'payment', component: PaymentComponent },
      { path: 'payment-confirmation', component: PaymentConfirmationComponent },
      { path: 'my-tickets', component: MyTicketsComponent },
    ]
  },
  { path: '**', redirectTo: '/signin', pathMatch: 'full' },
];
