const selectedShowId = localStorage.getItem('selectedShowId');
const selectedScreenId = localStorage.getItem('selectedScreenId');
const selectedMovieTitle = localStorage.getItem('selectedMovieTitle');

const selectedShow = document.getElementById('selectedShow');

selectedShow.textContent =
    `${selectedMovieTitle} | Screen ${selectedScreenId} | Show ID: ${selectedShowId}`;

async function fetchSeats() {
    try {
        const response = await fetch(`/api/seats/${selectedShowId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch seats');
        }

        const seats = await response.json();

        console.log('Seats:', seats);


    const seatList = document.getElementById('seatList');

        // Group seats according to their row
        const seatRows = {};

        seats.forEach(seat => {
            if (!seatRows[seat.row_label]) {
                seatRows[seat.row_label] = [];
            }

            seatRows[seat.row_label].push(seat);
        });

        // Create a row and buttons for each group
        Object.keys(seatRows).sort().forEach(rowLabel => {
            const rowContainer = document.createElement('div');
            rowContainer.classList.add('seat-row');

            const rowName = document.createElement('span');
            rowName.classList.add('row-label');
            rowName.textContent = rowLabel;

            rowContainer.appendChild(rowName);

            seatRows[rowLabel].forEach(seat => {
                const seatButton = document.createElement('button');

                seatButton.textContent =
                    `${seat.row_label}${seat.seat_number}`;

                seatButton.classList.add('seat-button');

                // Apply the seat category
                if (seat.seat_type === 'Regular') {
                    seatButton.classList.add('regular-seat');
                } else if (seat.seat_type === 'Premium') {
                    seatButton.classList.add('premium-seat');
                }

                // Disable unavailable seats
                if (seat.seat_status !== 'AVAILABLE') {
                    seatButton.disabled = true;
                    seatButton.classList.add('unavailable-seat');
                }

                rowContainer.appendChild(seatButton);
            });

            seatList.appendChild(rowContainer);
        });

    } catch (error) {
        console.error('Error fetching seats:', error);
    }
}

fetchSeats();