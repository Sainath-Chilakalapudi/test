import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MovieService, SeatingArrangement } from '../services/movie.service';

interface Seat {
  id: string;
  row: string;
  number: number;
  status: 'available' | 'booked' | 'selected';
  price: number;
}

interface BookingData {
  movieId: number;
  theatreId: number;
  showtimeId: number;
  selectedDay: string;
  selectedTime: string;
  theatreName: string;
  movieTitle: string;
  showType: string;
  priceRange: string;
}



@Component({
  selector: 'app-seat-selection',
  imports: [CommonModule, FormsModule],
  templateUrl: './seat-selection.component.html',
  styleUrl: './seat-selection.component.css'
})
export class SeatSelectionComponent implements OnInit {
  bookingData: BookingData | null = null;
  seats: Seat[] = [];
  selectedSeats: Seat[] = [];
  availableShowtimes: any[] = [];
  selectedShowtime: string = '';

  seatingArrangement: SeatingArrangement | null = null;

  constructor(private router: Router, private movieService: MovieService) {}

  ngOnInit(): void {
    this.loadBookingData();
    this.loadSeatingArrangement();
    this.loadAvailableShowtimes();
    this.loadSelectedSeatsFromStorage();
  }

  loadSeatingArrangement(): void {
    // Load seating arrangement from service
    this.movieService.getSeatingArrangement().subscribe(arrangement => {
      this.seatingArrangement = arrangement;
      this.generateSeatsFromArrangement();
    });
  }

  loadBookingData(): void {
    const data = localStorage.getItem('bookingData');
    if (data) {
      this.bookingData = JSON.parse(data);
    } else {
      // Redirect back if no booking data
      this.router.navigate(['/home']);
    }
  }

  generateSeatsFromArrangement(): void {
    if (!this.seatingArrangement) return;

    this.seats = [];
    this.seatingArrangement.layout.forEach((row, rowIndex) => {
      row.forEach(seatId => {
        if (seatId === null) {
          // Add space for null values
          this.seats.push({
            id: `space-${rowIndex}-${Math.random()}`,
            row: String.fromCharCode(65 + rowIndex), // A, B, C...
            number: 0,
            status: 'available',
            price: 0
          });
        } else {
          const isBooked = this.seatingArrangement!.booked.includes(seatId);
          const rowLetter = seatId.charAt(0);
          const seatNumber = parseInt(seatId.substring(1));
          this.seats.push({
            id: seatId,
            row: rowLetter,
            number: seatNumber,
            status: isBooked ? 'booked' : 'available',
            price: this.getSeatPrice(rowLetter)
          });
        }
      });
    });
  }

  getSeatPrice(row: string): number {
    if (this.seatingArrangement) {
      return this.seatingArrangement.pricing[row] || 200;
    }
    return 200;
  }

  getSeatsForRow(row: string): Seat[] {
    return this.seats.filter(seat => seat.row === row && !seat.id.includes('space'));
  }

  loadAvailableShowtimes(): void {
    if (!this.bookingData) return;

    this.movieService.getTheatreById(this.bookingData.theatreId).subscribe(theatre => {
      if (theatre) {
        const showtime = theatre.showtimes.find((s: any) => s.id === this.bookingData?.showtimeId);
        if (showtime) {
          this.availableShowtimes = showtime.times.map((time: any) => ({
            time: time,
            label: `${time} - ${showtime.type}`
          }));
          this.selectedShowtime = this.bookingData?.selectedTime || '';
        }
      }
    });
  }

  toggleSeatSelection(seatId: string): void {
    const seat = this.getSeatById(seatId);
    if (!seat) return;

    if (seat.status === 'selected') {
      seat.status = 'available';
      this.selectedSeats = this.selectedSeats.filter(s => s.id !== seatId);
    } else {
      seat.status = 'selected';
      this.selectedSeats.push(seat);
    }
  }

  isSeatSelected(seatId: string): boolean {
    return this.selectedSeats.some(seat => seat.id === seatId);
  }

  getSeatById(seatId: string): Seat | undefined {
    return this.seats.find(s => s.id === seatId);
  }

  onShowtimeChange(): void {
    if (this.bookingData && this.selectedShowtime !== this.bookingData.selectedTime) {
      // Update booking data with new showtime
      this.bookingData.selectedTime = this.selectedShowtime;
      localStorage.setItem('bookingData', JSON.stringify(this.bookingData));

      // Regenerate seats for new showtime
      this.seats = [];
      this.selectedSeats = [];
      this.generateSeatsFromArrangement();
    }
  }

  getTotalPrice(): number {
    return this.selectedSeats.reduce((total, seat) => total + seat.price, 0);
  }

  returnToSchedule(): void {
    localStorage.removeItem('bookingData');
    localStorage.removeItem('selectedSeats');
    this.router.navigate(['/home/schedule', this.bookingData?.movieId]);
  }

  confirmBooking(): void {
    if (this.selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }

    // Store selected seats in localStorage for payment page
    localStorage.setItem('selectedSeats', JSON.stringify(this.selectedSeats));

    // Navigate to payment confirmation page
    this.router.navigate(['./payment'], { relativeTo: this.router.routerState.root.firstChild });
  }

  getSeatClass(seat: Seat): string {
    if (seat.id.includes('space')) return 'seat-space';
    return `seat seat-${seat.status}`;
  }

  getSelectedSeatsText(): string {
    return this.selectedSeats.length > 0 ? this.selectedSeats.map(s => s.id).join(', ') : 'None';
  }

  loadSelectedSeatsFromStorage(): void {
    const seatsData = localStorage.getItem('selectedSeats');
    if (seatsData) {   
      this.selectedSeats = JSON.parse(seatsData);
      // Update seat statuses to reflect selected seats
      this.selectedSeats.forEach(selectedSeat => {
        const seat = this.seats.find(s => s.id === selectedSeat.id);
        if (seat) {
          seat.status = 'selected';
        }
      });
    }
  }

}
