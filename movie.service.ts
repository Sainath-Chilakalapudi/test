import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap } from 'rxjs';

export interface Movie {
  id: string;
  title: string;
  image: string;
  rating: string;
  duration: string;
  certificate: string;
  director: string;
  genre: string[];
  category: string;
}

export interface MovieSection {
  name: string;
  movie_ids: string[];
}

export interface Showtime {
  id: number;
  type: string;
  price_min: number;
  price_max: number;
  times: string[];
}

export interface Theatre {
  id: number;
  name: string;
  location: string;
  logo: string;
  showtimes: Showtime[];
}

export interface SeatingArrangement {
  layout: (string | null)[][];
  pricing: { [key: string]: number };
  booked: string[];
}

export interface Ticket {
  id: string;
  userId: number;
  movieId: string;
  theatreId: number;
  showtimeId: number;
  selectedDay: string;
  selectedTime: string;
  selectedSeats: string[];
  totalPrice: number;
  bookingDate: string;
  status: 'active' | 'used' | 'cancelled';
}

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.apiUrl}/movies`);
  }

  getMovieSections(): Observable<MovieSection[]> {
    return this.http.get<MovieSection[]>(`${this.apiUrl}/movie-sections`);
  }

  getMoviesByIds(ids: string[]): Observable<Movie[]> {
    return this.getMovies().pipe(
      map(movies => movies.filter(movie => ids.includes(movie.id)))
    );
  }

  getMoviesBySectionName(sectionName: string): Observable<Movie[]> {
    return this.getMovieSections().pipe(
      map(sections => sections.find(s => s.name === sectionName)),
      map(section => section ? section.movie_ids : []),
      switchMap(ids => this.getMovies().pipe(
        map(movies => movies.filter(movie => ids.includes(movie.id)))
      ))
    );
  }

  getNowShowingMovies(): Observable<Movie[]> {
    return this.getMoviesBySectionName('Now Showing');
  }

  getSpotlightMovies(): Observable<Movie[]> {
    return this.getMoviesBySectionName('Spotlight');
  }

  getComingSoonMovies(): Observable<Movie[]> {
    return this.getMoviesBySectionName('Coming Soon');
  }

  getTheatres(): Observable<Theatre[]> {
    return this.http.get<Theatre[]>(`${this.apiUrl}/theatres`);
  }

  getTheatreById(id: number): Observable<Theatre | undefined> {
    return this.getTheatres().pipe(
      map(theatres => theatres.find(theatre => theatre.id === id))
    );
  }

  getTheatresByLocation(location: string): Observable<Theatre[]> {
    return this.getTheatres().pipe(
      map(theatres => theatres.filter(theatre => theatre.location === location))
    );
  }

  getLocations(): Observable<string[]> {
    return this.getTheatres().pipe(
      map(theatres => [...new Set(theatres.map(theatre => theatre.location))])
    );
  }

  getSeatingArrangement(): Observable<SeatingArrangement> {
    return this.http.get<SeatingArrangement>(`${this.apiUrl}/seating-arrangement`);
  }

  // Ticket methods
  getTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/tickets`);
  }

  getTicketsByUserId(userId: number): Observable<Ticket[]> {
    return this.getTickets().pipe(
      map(tickets => tickets.filter(ticket => ticket.userId === userId))
    );
  }

  createTicket(ticket: Omit<Ticket, 'id'>): Observable<Ticket> {
    return this.http.post<Ticket>(`${this.apiUrl}/tickets`, ticket);
  }
}
