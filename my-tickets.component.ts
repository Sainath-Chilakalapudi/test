import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map } from 'rxjs';
import { MovieService, Ticket, Movie, Theatre, Showtime } from '../services/movie.service';
import { AuthService } from '../services/auth.service';
import { TicketCardComponent } from '../ticket-card/ticket-card.component';

interface TicketWithDetails extends Ticket {
  movie: Movie;
  theatre: Theatre;
  showtime: Showtime;
}

@Component({
  selector: 'app-my-tickets',
  imports: [CommonModule, TicketCardComponent],
  templateUrl: './my-tickets.component.html',
  styleUrl: './my-tickets.component.css'
})
export class MyTicketsComponent implements OnInit {
  ticketsWithDetails$: Observable<TicketWithDetails[]>;

  constructor(
    private movieService: MovieService,
    private authService: AuthService
  ) {
    this.ticketsWithDetails$ = combineLatest([
      this.movieService.getTicketsByUserId(this.authService.getCurrentUserId()!),
      this.movieService.getMovies(),
      this.movieService.getTheatres()
    ]).pipe(
      map(([tickets, movies, theatres]) => {
        return tickets.map(ticket => {
          const movie = movies.find(m => m.id === ticket.movieId)!;
          const theatre = theatres.find(t => t.id === ticket.theatreId)!;
          const showtime = theatre.showtimes.find(s => s.id === ticket.showtimeId)!;

          return {
            ...ticket,
            movie,
            theatre,
            showtime
          };
        });
      })
    );
  }

  ngOnInit(): void {}
}
