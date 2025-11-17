import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MovieService, Ticket } from '../services/movie.service';
import { AuthService } from '../services/auth.service';

interface BookingData {
  movieId: string;
  theatreId: number;
  showtimeId: number;
  selectedDay: string;
  selectedTime: string;
  theatreName: string;
  movieTitle: string;
  showType: string;
  priceRange: string;
}

interface Seat {
  id: string;
  row: string;
  number: number;
  status: 'available' | 'booked' | 'selected';
  price: number;
}

@Component({
  selector: 'app-payment',
  imports: [CommonModule],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css'
})
export class PaymentComponent implements OnInit {
  bookingData: BookingData | null = null;
  selectedSeats: Seat[] = [];
  selectedPaymentMethod: string = 'credit-card';

  constructor(private router: Router, private movieService: MovieService, private authService: AuthService) {}

  ngOnInit(): void {
    this.loadBookingData();
    this.loadSelectedSeats();
  }

  loadBookingData(): void {
    const data = localStorage.getItem('bookingData');
    if (data) {
      this.bookingData = JSON.parse(data);
    } else {
      this.router.navigate(['/home']);
    }
  }

  loadSelectedSeats(): void {
    const seatsData = localStorage.getItem('selectedSeats');
    if (seatsData) {
      this.selectedSeats = JSON.parse(seatsData);
    }
  }

  getTotalPrice(): number {
    return this.selectedSeats.reduce((total, seat) => total + seat.price, 0);
  }

  getSeatType(): string {
    if (!this.bookingData?.showType) return 'Regular';
    const type = this.bookingData.showType.split(' ')[0]; // Get first word
    return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase(); // Capitalize first letter
  }

  getSeatRate(): number {
    return this.selectedSeats.length > 0 ? this.selectedSeats[0].price : 0;
  }

  getServiceFee(): number {
    return Math.round(this.getTotalPrice() * 0.1); // 10% service fee
  }

  getPromoDiscount(): number {
    return 50; // Fixed promo discount for demo
  }

  getFinalAmount(): number {
    return this.getTotalPrice() + this.getServiceFee() - this.getPromoDiscount();
  }

  getSelectedSeatsText(): string {
    return this.selectedSeats.length > 0 ? this.selectedSeats.map(s => s.id).join(', ') : 'None';
  }

  processPayment(): void {
    if (!this.bookingData || !this.selectedSeats.length) {
      return;
    }

    const userId = this.authService.getCurrentUserId();
    if (!userId) {
      return;
    }

    // Create ticket data
    const ticketData = {
      userId,
      movieId: this.bookingData.movieId,
      theatreId: this.bookingData.theatreId,
      showtimeId: this.bookingData.showtimeId,
      selectedDay: this.bookingData.selectedDay,
      selectedTime: this.bookingData.selectedTime,
      selectedSeats: this.selectedSeats.map(seat => seat.id),
      totalPrice: this.getFinalAmount(),
      bookingDate: new Date().toISOString(),
      status: 'active' as const
    };

    // Save ticket to database
    this.movieService.createTicket(ticketData).subscribe({
      next: (ticket) => {
        console.log('Ticket created:', ticket);

        // Clear booking data
        localStorage.removeItem('bookingData');
        localStorage.removeItem('selectedSeats');

        // Navigate to payment confirmation page
        this.router.navigate(['./payment-confirmation'], { relativeTo: this.router.routerState.root.firstChild });
      },
      error: (error) => {
        console.error('Error creating ticket:', error);
        // Still navigate to confirmation for demo purposes
        localStorage.removeItem('bookingData');
        localStorage.removeItem('selectedSeats');
        this.router.navigate(['./payment-confirmation'], { relativeTo: this.router.routerState.root.firstChild });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['./seat-selection'], { relativeTo: this.router.routerState.root.firstChild });
  }
}
