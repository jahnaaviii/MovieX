// Get the selected city from localStorage
const selectedCityId = localStorage.getItem('selectedCityId');
const selectedCityName = localStorage.getItem('selectedCityName');

// Display the selected city name
const cityHeading = document.getElementById('selectedCity');

cityHeading.textContent = `Showing cinemas in ${selectedCityName}`;

async function fetchCinemas() {

    try {

        const response = await fetch(`/api/cinemas/${selectedCityId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch cinemas');
        }

        const cinemas = await response.json();

        console.log('Cinemas:', cinemas);
const cinemaList = document.getElementById('cinemaList');
cinemas.forEach(cinema => {
        // Create cinema card
    const cinemaCard = document.createElement('div');
    cinemaCard.classList.add('cinema-card');

        // Listen for cinema card clicks
    cinemaCard.addEventListener('click', () => {

        localStorage.setItem('selectedCinemaId', cinema.cinema_id);
        localStorage.setItem('selectedCinemaName', cinema.cinema_name);

        window.location.href = 'shows.html';

        console.log('Selected Cinema:', cinema.cinema_name);
        console.log('Selected Cinema ID:', cinema.cinema_id);

    });

    // Create cinema name
    const cinemaName = document.createElement('h3');
    cinemaName.textContent = cinema.cinema_name;
    // Create cinema address
    const cinemaAddress = document.createElement('p');
    cinemaAddress.textContent = cinema.address;

    cinemaCard.appendChild(cinemaName);
    cinemaCard.appendChild(cinemaAddress);

    cinemaList.appendChild(cinemaCard);


});

    } catch (error) {

        console.error('Error fetching cinemas:', error);

    }

}

fetchCinemas();
