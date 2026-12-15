
async function fetchMovieDetails() {

    try {

        // Get the movie ID from the URL
        const urlParams = new URLSearchParams(window.location.search);

        const movieId = urlParams.get('id');

        // Check whether a movie ID exists
        if (!movieId) {
            throw new Error('Movie ID is missing from URL');
        }

        // Request the selected movie from the backend
        const response = await fetch(`/api/movies/${movieId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch movie details');
        }

        // Convert JSON response into JavaScript data
        const movie = await response.json();

        console.log('Selected Movie:', movie);
        // Find the section where movie details should appear
const movieDetails = document.getElementById('movieDetails');

// Display the movie information
movieDetails.innerHTML = `
    <div class="movie-detail-card">

        <img src="${movie.poster_url}" alt="${movie.title}">

        <div class="movie-detail-info">

            <h1>${movie.title}</h1>

            <p>${movie.description || 'No description available.'}</p>

            <p><strong>Genre:</strong> ${movie.genre}</p>

            <p><strong>Duration:</strong> ${movie.duration_minutes} minutes</p>

            <p><strong>Language:</strong> ${movie.language}</p>

            <p><strong>Release Date:</strong> ${movie.release_date}</p>

            <a href="index.html?movieId=${movie.movie_id}#cities"
            class="book-btn">
            Book Tickets
            </a>

        </div>

    </div>
`;
{/* <button class="book-btn">Book Tickets</button> <a> instead of a <button>.*/}
    } catch (error) {

        console.error('Error:', error.message);

    }

}

fetchMovieDetails();
