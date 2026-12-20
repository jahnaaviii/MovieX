
// Retrieve booking confirmation from sessionStorage
const bookingConfirmation = JSON.parse(
    sessionStorage.getItem('bookingConfirmation') || 'null'
);

// Check whether booking information exists
if (!bookingConfirmation) {

    alert('Booking information not found.');

    window.location.href = 'index.html';

} else {

    // Display booking information
    document.getElementById('bookingId').textContent =
        bookingConfirmation.bookingId;

    document.getElementById('movieTitle').textContent =
        localStorage.getItem('selectedMovieTitle') || 'Movie';

    document.getElementById('showId').textContent =
        bookingConfirmation.showId;

    document.getElementById('screenId').textContent =
        localStorage.getItem('selectedScreenId') || 'Not available';

    document.getElementById('seatNumbers').textContent =
        bookingConfirmation.selectedSeatIds.join(', ');

    document.getElementById('guestName').textContent =
        bookingConfirmation.guestDetails.name;

    document.getElementById('guestEmail').textContent =
        bookingConfirmation.guestDetails.email;

    document.getElementById('guestPhone').textContent =
        bookingConfirmation.guestDetails.phone;

    document.getElementById('totalAmount').textContent =
        `₹${bookingConfirmation.totalAmount}`;

    document.getElementById('paymentMethod').textContent =
        bookingConfirmation.paymentMethod;

    document.getElementById('paymentStatus').textContent =
        bookingConfirmation.paymentStatus;

    document.getElementById('bookingStatus').textContent =
        bookingConfirmation.bookingStatus;
}
