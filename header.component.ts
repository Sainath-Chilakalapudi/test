import { Component, OnInit } from '@angular/core';
import { AuthService, User } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MovieService, Movie } from '../services/movie.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-header',
  imports: [FormsModule,
    CommonModule,
    MovieCardComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;
  searchQuery: string = '';
  searchResults: Movie[] = [];
  showSearchResults: boolean = false;

  constructor(private authService: AuthService, private router: Router, private movieService: MovieService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
  }

  onSearchInput(event: any): void {
    const query = event.target.value;
    this.searchQuery = query;

    if (query.length >= 2) {
      this.performSearch(query);
    } else {
      this.showSearchResults = false;
      this.searchResults = [];
    }
  }

  performSearch(query: string): void {
    this.movieService.getMovies().subscribe(movies => {
      this.searchResults = movies.filter((movie: Movie) =>
        movie.title.toLowerCase().includes(query.toLowerCase())
      );
      this.showSearchResults = this.searchResults.length > 0;
    });
  }

  onSearch(): void {
    // Implement search functionality
    console.log('Searching for:', this.searchQuery);
  }

  getUserInitial(): string {
    return this.currentUser?.username?.charAt(0).toUpperCase() || 'U';
  }

  selectMovie(movie: Movie): void {
    this.showSearchResults = false;
    this.searchQuery = '';
    this.router.navigate(['/home/schedule', movie.id]);
  }

  goToHome(): void {
    // Clear booking data when navigating to home
    localStorage.removeItem('bookingData');
    localStorage.removeItem('selectedSeats');
    this.router.navigate(['/home']);
  }
}
