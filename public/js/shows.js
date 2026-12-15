// Get selected cinema details
const selectedCinemaId = localStorage.getItem('selectedCinemaId');
const selectedCinemaName = localStorage.getItem('selectedCinemaName');

// Display selected cinema
const cinemaHeading = document.getElementById('selectedCinema');
cinemaHeading.textContent = `Showing shows at ${selectedCinemaName}`;


// Fetch screens for the selected cinema
async function fetchScreens() {

    try {

        const response = await fetch(`/api/screens/${selectedCinemaId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch screens');
        }

        const screens = await response.json();

        console.log('Screens:', screens);

const showList = document.getElementById('showList');

screens.forEach(screen => {

    // Create screen card
    const screenCard = document.createElement('div');
    screenCard.classList.add('screen-card');

    // Create screen name
    const screenName = document.createElement('h3');
    screenName.textContent = screen.screen_name;

    // Create screen information
    const screenInfo = document.createElement('p');
    screenInfo.textContent = `${screen.screen_type} | ${screen.total_seats} seats`;

    // Add elements to screen card
    screenCard.appendChild(screenName);
    screenCard.appendChild(screenInfo);

    // Add screen card to page
    showList.appendChild(screenCard);

   // fetchShowsForScreen(screen.screen_id);
   fetchShowsForScreen(screen.screen_id, screenCard);

});

    } catch (error) {

        console.error('Error fetching screens:', error);

    }

}

fetchScreens();

// Fetch shows for a particular screen
//async function fetchShowsForScreen(screenId) {
async function fetchShowsForScreen(screenId, screenCard) {

    try {

        const response = await fetch(`/api/shows/${screenId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch shows');
        }

        const shows = await response.json();

        console.log(`Shows for screen ${screenId}:`, shows);

        if (shows.length === 0) {
            const noShows = document.createElement('p');
            noShows.textContent = 'No shows available';
            screenCard.appendChild(noShows);
            return;
        }

        shows.forEach(show => {

            const showInfo = document.createElement('div');
            showInfo.classList.add('show-info');

            const movieTitle = document.createElement('h4');
            movieTitle.textContent = show.movie_title;

            //const showTime = document.createElement('p');
            const showTime = document.createElement('button');
            showTime.classList.add('show-time-btn');

            const startTime = new Date(show.start_time);

            showTime.textContent = startTime.toLocaleTimeString('en-IN', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });

showTime.addEventListener('click', () => {

    localStorage.setItem('selectedShowId', show.show_id);
    localStorage.setItem('selectedScreenId', show.screen_id);
    localStorage.setItem('selectedMovieTitle', show.movie_title);

    console.log('Selected Show:', show.show_id);
    console.log('Selected Movie:', show.movie_title);
    console.log('Selected Screen:', show.screen_id);
window.location.href = 'seat-selection.html';
});

            showInfo.appendChild(movieTitle);
            showInfo.appendChild(showTime);

            screenCard.appendChild(showInfo);
        });

    } catch (error) {

        console.error('Error fetching shows:', error);

    }

}
