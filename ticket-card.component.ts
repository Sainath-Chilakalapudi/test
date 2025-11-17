import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovieService, Ticket, Movie, Theatre, Showtime } from '../services/movie.service';

interface TicketWithDetails extends Ticket {
  movie: Movie;
  theatre: Theatre;
  showtime: Showtime;
}

@Component({
  selector: 'app-ticket-card',
  imports: [CommonModule],
  templateUrl: './ticket-card.component.html',
  styleUrl: './ticket-card.component.scss'
})
export class TicketCardComponent {
  @Input() ticket!: TicketWithDetails;

  getFormattedDateTime(): string {
    const date = new Date(this.ticket.bookingDate);
    const day = date.getDate();
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year} ${this.ticket.selectedTime}`;
  }

  getTheatreInfo(): string {
    return `${this.ticket.theatre.name} (${this.ticket.showtime.type})`;
  }
}
