import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService, Theatre, Movie } from '../services/movie.service';

@Component({
  selector: 'app-schedule',
  imports: [CommonModule, FormsModule],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.css'
})
export class ScheduleComponent implements OnInit, OnDestroy {
  days: Date[] = [];
  selectedDay: Date = new Date();
  locations: string[] = [];
  selectedLocation: string = '';
  theatres: Theatre[] = [];
  filteredTheatres: Theatre[] = [];
  searchQuery: string = '';
  sortBy: string = 'name';
  selectedShowtime: { theatreId: number; showtimeId: number; time: string } | null = null;
  selectedMovie: Movie | null = null;
  imageSrc: string = '';
  private routeSub: any;

  constructor(private movieService: MovieService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.generateDays();
    this.loadData();
    this.routeSub = this.route.params.subscribe(params => {
      const movieId = params['movieId'];
      if (movieId) {
        this.movieService.getMovies().subscribe(movies => {
          this.selectedMovie = movies.find(m => m.id === movieId) || null;
        });
      } else {
        // For demo, select first movie if no movieId
        this.movieService.getMovies().subscribe(movies => {
          this.selectedMovie = movies[0];
        });
      }
    });
    this.selectedDay = new Date(); // Set current day as selected by default
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  generateDays(): void {
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const day = new Date(today);
      day.setDate(today.getDate() + i);
      this.days.push(day);
    }
  }

  loadData(): void {
    this.movieService.getTheatres().subscribe(theatres => {
      this.theatres = theatres;
      this.filterTheatres();
    });
    this.movieService.getLocations().subscribe(locations => {
      this.locations = ['All', ...locations];
      this.selectedLocation = 'All';
    });
  }

  selectDay(day: Date): void {
    this.selectedDay = day;
  }

  onLocationChange(): void {
    this.filterTheatres();
  }

  filterTheatres(): void {
    let filtered = this.theatres;

    if (this.selectedLocation && this.selectedLocation !== 'All') {
      filtered = filtered.filter(theatre => theatre.location === this.selectedLocation);
    }

    if (this.searchQuery) {
      filtered = filtered.filter(theatre =>
        theatre.name.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    this.filteredTheatres = this.sortTheatres(filtered);
  }

  sortTheatres(theatres: Theatre[]): Theatre[] {
    return theatres.sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          const aMinPrice = Math.min(...a.showtimes.map(s => s.price_min));
          const bMinPrice = Math.min(...b.showtimes.map(s => s.price_min));
          return aMinPrice - bMinPrice;
        default:
          return 0;
      }
    });
  }

  onSearchChange(): void {
    this.filterTheatres();
  }

  onSortChange(): void {
    this.filterTheatres();
  }

  selectShowtime(theatreId: number, showtimeId: number, time: string): void {
    if (this.selectedShowtime &&
        this.selectedShowtime.theatreId === theatreId &&
        this.selectedShowtime.showtimeId === showtimeId &&
        this.selectedShowtime.time === time) {
      this.selectedShowtime = null;
    } else {
      this.selectedShowtime = { theatreId, showtimeId, time };
    }
  }

  getSelectedTheatre(): Theatre | undefined {
    if (!this.selectedShowtime) return undefined;
    let theatre: Theatre | undefined;
    this.movieService.getTheatreById(this.selectedShowtime.theatreId).subscribe(t => theatre = t);
    return theatre;
  }

  getSelectedShowtime(): any {
    if (!this.selectedShowtime) return null;
    const theatre = this.getSelectedTheatre();
    return theatre?.showtimes.find(s => s.id === this.selectedShowtime!.showtimeId);
  }

  getAgeRestriction(certificate: string): string {
    const restrictions: { [key: string]: string } = {
      'U': 'All Ages',
      'UA': '12+',
      'A': '18+',
      'PG': 'Parental Guidance',
      'PG-13': '13+',
      'R': '17+'
    };
    return restrictions[certificate] || certificate;
  }

  formatDuration(duration: string): string {
    // Assuming duration is in minutes, convert to hours and minutes
    const minutes = parseInt(duration);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }

  bookNow(): void {
    if (!this.selectedShowtime) {
      alert('Please select a showtime first');
      return;
    }

    const bookingData = {
      movieId: this.selectedMovie?.id,
      theatreId: this.selectedShowtime.theatreId,
      showtimeId: this.selectedShowtime.showtimeId,
      selectedDay: this.selectedDay.toISOString(),
      selectedTime: this.selectedShowtime.time,
      theatreName: this.getSelectedTheatre()?.name,
      movieTitle: this.selectedMovie?.title,
      showType: this.getSelectedShowtime()?.type,
      priceRange: `₹${this.getSelectedShowtime()?.price_min} - ₹${this.getSelectedShowtime()?.price_max}`
    };

    localStorage.setItem('bookingData', JSON.stringify(bookingData));
    this.router.navigate(['/home/seat-selection']);
  }

  scrollDays(direction: number): void {
    // Implement horizontal scrolling for days
    const container = document.querySelector('.days-wrapper') as HTMLElement;
    if (container) {
      const scrollAmount = direction * 200;
      container.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  }

  isToday(day: Date): boolean {
    const today = new Date();
    return day.toDateString() === today.toDateString();
  }

  onImageError(): void {
    this.imageSrc = '';
  }
}
