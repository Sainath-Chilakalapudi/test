import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../services/auth.service';
import { MovieService, Movie, MovieSection } from '../services/movie.service';
import { HeaderComponent } from '../header/header.component';
import { MovieSectionComponent } from '../movie-section/movie-section.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [CommonModule, HeaderComponent, MovieSectionComponent, RouterOutlet],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  currentUser: User | null = null;
  movieSections: MovieSection[] = [];
  movies: Movie[] = [];

  constructor(
    private authService: AuthService,
    public router: Router,
    private movieService: MovieService
  ) {}

  ngOnInit(): void {
    // Guard will handle authentication check, so we can directly get user
    this.currentUser = this.authService.getCurrentUser();

    // Load movie sections and movies
    this.loadData();
  }

  loadData(): void {
    this.movieService.getMovieSections().subscribe(sections => {
      this.movieSections = sections;
    });
    this.movieService.getMovies().subscribe(movies => {
      this.movies = movies;
    });
  }

  getMoviesForSection(section: MovieSection): Movie[] {
    return this.movies.filter(movie => section.movie_ids.includes(movie.id));
  }

  signOut(): void {
    this.authService.signOut();
    this.router.navigate(['/signin']);
  }

  goToTickets(): void {
    this.router.navigate(['/home/payment-confirmation']);
  }

  trackBySectionName(index: number, section: MovieSection): string {
    return section.name;
  }
}
