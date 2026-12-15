
// =================================
// 1. FETCH MOVIES FROM BACKEND
// =================================

async function fetchMovies() {

try {
        // Save selected movie ID from URL
const homepageParams = new URLSearchParams(window.location.search);
const bookingMovieId = homepageParams.get('movieId');

if (bookingMovieId) {
    localStorage.setItem('selectedMovieId', bookingMovieId);
}

        const response = await fetch('/api/movies');

        if (!response.ok) {
            throw new Error('Failed to fetch movies');
        }

        const movies = await response.json();

        // Find the movie container in HTML
        const movieList = document.getElementById('movieList');

        // Loop through all movies
        movies.forEach(movie => {

            // Create the main movie card
            const movieCard = document.createElement('div');
            movieCard.classList.add('movie-card');


            // Create the poster container
            const poster = document.createElement('div');
            poster.classList.add('movie-poster');


            // Check whether a poster URL exists
            if (movie.poster_url) {

                const posterImage = document.createElement('img');

                posterImage.src = movie.poster_url;
                posterImage.alt = movie.title;

                poster.appendChild(posterImage);
            
            } else {

                // Fallback when poster URL is missing
                poster.classList.add('poster-placeholder');
                poster.textContent = 'Poster coming soon';
            
            }


            // Create movie information container
            const movieInfo = document.createElement('div');
            movieInfo.classList.add('movie-info');


            // Create movie title
            const title = document.createElement('h3');
            title.textContent = movie.title;


            // Create movie genre
            const genre = document.createElement('p');
            genre.textContent = movie.genre;


            // Create movie duration and language
            const details = document.createElement('p');

            details.textContent =
                `${movie.duration_minutes} min · ${movie.language}`;


            // Create booking link
            const bookingLink = document.createElement('a');
    
            // The interesting answer is: there is no JavaScript event listener (that would also work)( for this particular button! The browser has built-in click behaviour for HTML anchor (<a>) elements. So, we can use the href attribute to navigate to the movie details page. This is a simpler and more standard approach than adding a JavaScript event listener.)
            // in our code for this particular button! The browser has built-in click
            //  behaviour for HTML anchor (<a>) elements. imp understand

            // bookingLink.href = '#cities';//This used to takes the user to the Cities section on the homepage because your HTML has id="cities".
            bookingLink.href = `movie-details.html?id=${movie.movie_id}`;//This takes the user to the movie details page.
            bookingLink.classList.add('book-btn');
            // bookingLink.textContent = 'Select City to Book';
            bookingLink.textContent = 'View Details';


            // Add information inside movieInfo
            movieInfo.appendChild(title);
            movieInfo.appendChild(genre);
            movieInfo.appendChild(details);
            movieInfo.appendChild(bookingLink);


            // Add poster and information inside movieCard
            movieCard.appendChild(poster);
            movieCard.appendChild(movieInfo);


            // Add complete card to the HTML container
            movieList.appendChild(movieCard);

        });

    } catch (error) {

        console.error('Error fetching movies:', error);

    }

}


// Execute the function
//fetchMovies();
// Previously, we called fetchMovies() independently.
// However, when navigating from movie-details.html using the Book Tickets link,
// the homepage may try to scroll to #cities before dynamic content finishes loading.
// This can cause incorrect scrolling because JavaScript is still creating movie cards.
// Therefore, we now execute fetchMovies() and fetchCities() together using Promise.all()
// at the bottom of this file, and scroll only after both functions finish.


// =================================
// 2. FETCH CITIES FROM BACKEND
// =================================

async function fetchCities() {

    try {

        // Request city data from our backend API
        const response = await fetch('/api/cities');

        if (!response.ok) {
            throw new Error('Failed to fetch cities');
        }

        // Convert JSON response into JavaScript data
        const cities = await response.json();

    // Find the navbar dropdown
const cityDropdown = document.getElementById('cityDropdown');

// Add every city as a dropdown option
cities.forEach(city => {

    const option = document.createElement('option');

    option.value = city.city_id;
    option.textContent = city.city_name;

    cityDropdown.appendChild(option);

});
// Why must this code come after the loop? ans see
// Retrieve previously selected city
const savedCityId = localStorage.getItem('selectedCityId');

// Set the dropdown to the saved city
if (savedCityId) {

    cityDropdown.value = savedCityId;

}

cityDropdown.addEventListener('change', () => {

    const selectedCityId = cityDropdown.value;

    const selectedCity = cities.find(city =>
        city.city_id == selectedCityId
    );

    if (selectedCity) {

        localStorage.setItem('selectedCityId', selectedCity.city_id);
        localStorage.setItem('selectedCityName', selectedCity.city_name);

        console.log('Selected City:', selectedCity.city_name);
        console.log('Selected City ID:', selectedCity.city_id);

    }

});

        // Find the city container in HTML
        const cityList = document.getElementById('cityList');

        // Create a card for every city
        cities.forEach(city => {

            const cityCard = document.createElement('div');
            cityCard.classList.add('city-card');


cityCard.addEventListener('click', () => {

    console.log('Selected City:', city.city_name);
    console.log('Selected City ID:', city.city_id);

    // Save selected city information
    localStorage.setItem('selectedCityId', city.city_id);
    localStorage.setItem('selectedCityName', city.city_name);

    //updateSelectedCityDisplay();
    // Update navbar dropdown
    cityDropdown.value = city.city_id;

    window.location.href = 'cinemas.html';

});


            // Create city name
            const cityName = document.createElement('h3');
            cityName.textContent = city.city_name;

            // Create state name
            const cityState = document.createElement('p');
            cityState.textContent = city.state;

            // Insert name and state into the card
            cityCard.appendChild(cityName);
            cityCard.appendChild(cityState);

            // Insert the card into the city container
            cityList.appendChild(cityCard);

        });

    } catch (error) {

        console.error('Error fetching cities:', error);

    }

}


// Execute the function
//fetchCities();
// Execute both functions and wait for their completion
Promise.all([
    fetchMovies(),
    fetchCities()
]).then(() => {

    // Scroll to Cities only when the URL contains #cities
    if (window.location.hash === '#cities') {

        document.getElementById('cities').scrollIntoView({
            behavior: 'smooth'
        });

    }

});

// =================================
// 3. MOVIE CAROUSEL
// =================================

const movieViewport = document.getElementById('movieViewport');
const movieList = document.getElementById('movieList');

const prevMovies = document.getElementById('prevMovies');
const nextMovies = document.getElementById('nextMovies');

let currentMoviePage = 0;

const moviesPerPage = 5;


function updateMovieCarousel() {

    const movieCard = movieList.querySelector('.movie-card');

    if (!movieCard) return;

    const cardWidth = movieCard.offsetWidth;

    const movieGap = 28;

    const slideDistance = (cardWidth + movieGap) * moviesPerPage;

    movieList.style.transform =
        `translateX(-${currentMoviePage * slideDistance}px)`;

    prevMovies.disabled = currentMoviePage === 0;

    nextMovies.disabled =
        (currentMoviePage + 1) * moviesPerPage >= movieList.children.length;

}


// Next arrow
nextMovies.addEventListener('click', () => {

    if ((currentMoviePage + 1) * moviesPerPage < movieList.children.length) {

        currentMoviePage++;

        updateMovieCarousel();

    }

});


// Previous arrow
prevMovies.addEventListener('click', () => {

    if (currentMoviePage > 0) {

        currentMoviePage--;

        updateMovieCarousel();

    }

});


// Update carousel when window size changes
window.addEventListener('resize', updateMovieCarousel);



// function updateSelectedCityDisplay() {

//     // Get the saved city name
//     const selectedCityName = localStorage.getItem('selectedCityName');

//     // Find the navbar element
//     const cityDisplay = document.getElementById('selectedCityDisplay');

//     // Update navbar if a city has been selected
//     if (selectedCityName && cityDisplay) {

//         cityDisplay.textContent = selectedCityName;

//     }

// }

// // Execute when the page loads
// updateSelectedCityDisplay(); so it updates after refresh onky so call this function in event listner click block so that it updates without refresh,- We had an <a> element with id="selectedCityDisplay".




// // =================================
// // 1. FETCH MOVIES FROM BACKEND
// // =================================

// async function fetchMovies() {

//     try {

//         const response = await fetch('/api/movies');

//         if (!response.ok) {
//             throw new Error('Failed to fetch movies');
//         }

//         const movies = await response.json();

//         // Get the movie container from HTML
//         const movieList = document.getElementById('movieList');

//         // Loop through every movie
//         movies.forEach(movie => {

//             // Create movie card
//             const movieCard = document.createElement('div');
//             movieCard.classList.add('movie-card');

//             // Create movie information
//             const movieInfo = document.createElement('div');
//             movieInfo.classList.add('movie-info');

//             // Movie title
//             const title = document.createElement('h3');
//             title.textContent = movie.title;

//             // Movie genre
//             const genre = document.createElement('p');
//             genre.textContent = movie.genre;

//             // Movie duration and language
//             const details = document.createElement('p');
//             details.textContent =
//                 `${movie.duration_minutes} min · ${movie.language}`;

//             // Add elements to movie information
//             movieInfo.appendChild(title);
//             movieInfo.appendChild(genre);
//             movieInfo.appendChild(details);

//             // Add movie information to card
//             movieCard.appendChild(movieInfo);

//             // Add card to webpage
//             movieList.appendChild(movieCard);

//         });

//     } catch (error) {

//         console.error('Error fetching movies:', error);

//     }

// }


// // Call the function
// fetchMovies();

// // =================================
// // 1. FETCH MOVIES FROM BACKEND
// // =================================

// async function fetchMovies() {

//     try {

//         const response = await fetch('/api/movies');

//         if (!response.ok) {
//             throw new Error('Failed to fetch movies');
//         }

//         const movies = await response.json();

//         console.log(movies);

//     } catch (error) {

//         console.error('Error fetching movies:', error);

//     }

// }


// // Call the function
// fetchMovies();

