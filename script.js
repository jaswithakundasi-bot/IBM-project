// Configuration
const API_KEY = '9151e326'; 
const API_URL = `https://www.omdbapi.com/?apikey=${API_KEY}&`;

// DOM Elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchResultsContainer = document.getElementById('search-results');
const movieDetailsContainer = document.getElementById('movie-details');
const backToSearchButton = document.getElementById('back-to-search');

// --- 1. API Interaction ---

/**
 * Searches for movies by title.
 * @param {string} query The search term.
 */
async function searchMovies(query) {
    if (!query) return;

    try {
        const response = await fetch(`${API_URL}s=${query}`);
        const data = await response.json();
        
        if (data.Response === "True") {
            renderMovies(data.Search);
        } else {
            searchResultsContainer.innerHTML = `<p class="error-message">No movies found for "${query}".</p>`;
        }
    } catch (error) {
        console.error("Error fetching movies:", error);
        searchResultsContainer.innerHTML = `<p class="error-message">Failed to connect to the movie database.</p>`;
    }
}

/**
 * Fetches detailed information for a single movie.
 * @param {string} imdbId The IMDB ID of the movie.
 */
async function getMovieDetails(imdbId) {
    try {
        const response = await fetch(`${API_URL}i=${imdbId}&plot=full`);
        const data = await response.json();
        if (data.Response === "True") {
            displayMovieDetails(data);
        }
    } catch (error) {
        console.error("Error fetching movie details:", error);
    }
}

// --- 2. Rendering ---

/**
 * Renders the movie search results as cards.
 * @param {Array<Object>} movies Array of movie objects.
 */
function renderMovies(movies) {
    // Clear previous results and show the grid
    searchResultsContainer.innerHTML = '';
    searchResultsContainer.classList.remove('hidden');
    movieDetailsContainer.classList.add('hidden');

    movies.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.dataset.imdbid = movie.imdbID;

        // Use a placeholder if the poster is "N/A"
        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';

        card.innerHTML = `
            <img src="${posterUrl}" alt="${movie.Title} Poster">
            <div class="movie-card-info">
                <h3>${movie.Title}</h3>
                <p>${movie.Year}</p>
            </div>
        `;
        
        // Add event listener to view details
        card.addEventListener('click', () => {
            getMovieDetails(movie.imdbID);
        });

        searchResultsContainer.appendChild(card);
    });
}

/**
 * Displays the detailed movie view and rating/comment section.
 * @param {Object} movie The detailed movie data.
 */
function displayMovieDetails(movie) {
    // Hide search results and show details
    searchResultsContainer.classList.add('hidden');
    movieDetailsContainer.classList.remove('hidden');
    
    // Get user's stored rating/comments
    const { rating, comments } = loadUserReview(movie.imdbID);

    movieDetailsContainer.innerHTML = `
        <button id="back-to-search">← Back to Search</button>
        <div class="details-poster">
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.Title} Poster">
        </div>
        <div class="details-content">
            <h2>${movie.Title} (${movie.Year})</h2>
            <p><strong>Genre:</strong> ${movie.Genre}</p>
            <p><strong>Director:</strong> ${movie.Director}</p>
            <p><strong>Cast:</strong> ${movie.Actors}</p>
            <p><strong>Plot:</strong> ${movie.Plot}</p>
            <p><strong>IMDB Rating:</strong> ${movie.imdbRating} / 10</p>
            
            <hr style="margin: 20px 0;">

            <h3>Your Review</h3>
            <form id="review-form" data-movie-id="${movie.imdbID}">
                <label for="user-rating">Rating (1-10):</label>
                <input type="number" id="user-rating" min="1" max="10" value="${rating || ''}" required style="width: 80px; padding: 5px; margin-left: 10px;">
                <br><br>
                <label for="user-comment">Comment:</label>
                <textarea id="user-comment" rows="4" style="width: 100%; padding: 10px; margin-top: 5px;">${comments || ''}</textarea>
                <button type="submit">Save Review</button>
            </form>
        </div>
    `;

    // Re-attach event listeners after re-rendering
    document.getElementById('back-to-search').addEventListener('click', () => {
        searchResultsContainer.classList.remove('hidden');
        movieDetailsContainer.classList.add('hidden');
    });

    document.getElementById('review-form').addEventListener('submit', handleReviewSubmit);
}

// --- 3. Local Storage Management (Ratings & Comments) ---

/**
 * Loads a user's review for a specific movie from Local Storage.
 * @param {string} imdbId The movie's IMDB ID.
 * @returns {{rating: (string|null), comments: (string|null)}}
 */
function loadUserReview(imdbId) {
    const reviews = JSON.parse(localStorage.getItem('movieReviews')) || {};
    return reviews[imdbId] || { rating: null, comments: null };
}

/**
 * Saves a user's review to Local Storage.
 * @param {string} imdbId The movie's IMDB ID.
 * @param {string} rating The user's rating.
 * @param {string} comments The user's comments.
 */
function saveUserReview(imdbId, rating, comments) {
    const reviews = JSON.parse(localStorage.getItem('movieReviews')) || {};
    reviews[imdbId] = { rating, comments };
    localStorage.setItem('movieReviews', JSON.stringify(reviews));
    alert('Review Saved Locally! ✅');
}

// --- 4. Event Handlers ---

/**
 * Handles the main movie search submission.
 */
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
        searchMovies(query);
    }
});

/**
 * Handles the submission of the review form.
 * @param {Event} e The submit event.
 */
function handleReviewSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const imdbId = form.dataset.movieId;
    const rating = document.getElementById('user-rating').value;
    const comment = document.getElementById('user-comment').value;

    if (rating && imdbId) {
        saveUserReview(imdbId, rating, comment);
    }
}

// Initial Load: Show a list of popular movies (e.g., searching for "action" on load)
document.addEventListener('DOMContentLoaded', () => {
    searchMovies('Action'); 
});