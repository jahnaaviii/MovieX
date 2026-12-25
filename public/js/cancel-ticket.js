
const cancelTicketForm = document.getElementById('cancelTicketForm');
const cancelMessage = document.getElementById('cancelMessage');

cancelTicketForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const bookingId = document.getElementById('bookingId').value;
    const guestEmail = document.getElementById('guestEmail').value.trim();

    cancelMessage.textContent = 'Processing your cancellation...';

    try {
        const response = await fetch('/api/bookings/cancel', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bookingId,
                guestEmail
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        cancelMessage.textContent =
            `Booking #${result.bookingId} cancelled successfully! ${result.releasedSeats} seat(s) released.`;

        cancelMessage.style.color = 'green';
        cancelTicketForm.reset();

    } catch (error) {
        cancelMessage.textContent = error.message;
        cancelMessage.style.color = 'red';
    }
});
