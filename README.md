# MOVIE TINGS — Premium Movie Discovery Website

A cinematic React + Tailwind CSS movie discovery web application powered by **The Movie Database (TMDB) API**.

## Features

- **Cinematic Home Showcase**: Full-width featured movie hero carousel with runtime, certification, rating, modal trailer playback, and horizontal carousels for Trending, Popular, Top Rated, and Coming Soon titles.
- **Explore Movies (`/movies`)**: Discover films with TMDB-backed Genre, Sort (Popularity, Rating, Release Date, Title), Release Year, Minimum Rating, debounced title search, and pagination.
- **Upcoming Releases (`/upcoming`)**: Browse upcoming theatrical releases with release-date sorting, genre filtering, search, and pagination.
- **Live Search (`/search` & Navbar Search Overlay)**: Debounced live suggestions with posters, ratings, and full search results page.
- **Immersive Movie Details (`/movie/:id`)**: Netflix-style muted looping background YouTube trailer (with automatic backdrop fallback), full sound Trailer Modal, movie statistics, cast & crew carousel, production dossier, similar movies, and recommendations.
- **Dark & Light Themes**: Persisted via `localStorage` with `#D00000` brand accent.

## Tech Stack

- React 19 (JavaScript ES6+)
- Vite
- Tailwind CSS v4
- React Router DOM
- Axios
- React Icons

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your TMDB credentials:
   ```env
   VITE_TMDB_BASE_URL=https://api.themoviedb.org/3
   VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p
   VITE_TMDB_API_KEY=your_tmdb_api_key_here
   VITE_TMDB_READ_ACCESS_TOKEN=your_tmdb_read_access_token_here
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
