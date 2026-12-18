const selectedShowId = localStorage.getItem('selectedShowId');
const selectedScreenId = localStorage.getItem('selectedScreenId');
const selectedMovieTitle = localStorage.getItem('selectedMovieTitle');

const selectedShow = document.getElementById('selectedShow');

selectedShow.textContent =
    `${selectedMovieTitle} | Screen ${selectedScreenId} | Show ID: ${selectedShowId}`;


// Store seats selected by the user
const selectedSeats = new Map();

function updateBookingSummary() {

    const selectedSeatList = document.getElementById('selectedSeatList');
    const totalAmount = document.getElementById('totalAmount');
    const continueBooking = document.getElementById('continueBooking');

    selectedSeatList.innerHTML = '';

    let total = 0;

    if (selectedSeats.size === 0) {
        selectedSeatList.textContent = 'No seats selected yet.';
    } else {

        selectedSeats.forEach(seat => {

            const seatInfo = document.createElement('p');

            const seatName = `${seat.row_label}${seat.seat_number}`;
            const seatPrice = Number(seat.ticket_price);

            seatInfo.textContent =
                `${seatName} - ${seat.seat_type} - ₹${seatPrice}`;

            selectedSeatList.appendChild(seatInfo);

            total += seatPrice;
        });
    }

    totalAmount.textContent = `₹${total}`;

    continueBooking.disabled = selectedSeats.size === 0;
}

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
// Select or deselect an available seat
seatButton.addEventListener('click', () => {

    if (selectedSeats.has(seat.show_seat_id)) {

        selectedSeats.delete(seat.show_seat_id);
        seatButton.classList.remove('selected-seat');

    } else {

        selectedSeats.set(seat.show_seat_id, seat);
        seatButton.classList.add('selected-seat');

    }
updateBookingSummary();
    console.log('Selected Seats:', Array.from(selectedSeats.values()));

});
                rowContainer.appendChild(seatButton);
            });

            seatList.appendChild(rowContainer);
        });

    } catch (error) {
        console.error('Error fetching seats:', error);
    }
}

fetchSeats();