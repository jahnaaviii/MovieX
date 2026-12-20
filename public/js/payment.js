
const paymentForm = document.getElementById('paymentForm');

paymentForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    // Retrieve previously stored booking information
    const guestDetails = JSON.parse(
        sessionStorage.getItem('guestDetails') || 'null'
    );

    const selectedSeatIds = JSON.parse(
        sessionStorage.getItem('selectedShowSeatIds') || '[]'
    );

    const selectedShowId = localStorage.getItem('selectedShowId');

    // Get the selected payment method
    const paymentMethod = document.querySelector(
        'input[name="paymentMethod"]:checked'
    ).value;

    if (!guestDetails || selectedSeatIds.length === 0 || !selectedShowId) {
        alert('Booking information is missing. Please start again.');
        window.location.href = 'index.html';
        return;
    }

    const bookingData = {
        guestDetails,
        selectedSeatIds,
        selectedShowId,
        paymentMethod
    };//We combine all the information into one JavaScript object.

    const confirmButton = document.getElementById('confirmPayment');
    confirmButton.disabled = true;
    confirmButton.textContent = 'Processing...';

    try {
//    Part	Meaning
// fetch()	=Sends an HTTP request
// URL	=Backend API endpoint
// method: 'POST'	We're sending data
// headers	Describes the format of the request body
// Content-Type: application/json	Tells the backend we're sending JSON
// JSON.stringify()	Converts the JavaScript object into a JSON string
// await	Waits for the server's response
        const response = await fetch('/api/bookings/confirm-demo-payment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();//- response.json() reads the JSON response sent by our backend.

        if (!response.ok) {//- response.ok checks whether the HTTP status indicates success.
            throw new Error(result.message || 'Booking failed');//- throw new Error() creates an error if the booking request fails.
        }
//If the backend confirms the booking:
//1. We temporarily store the confirmation response.
//2. We navigate to the confirmation page.
        sessionStorage.setItem(
            'bookingConfirmation',
            JSON.stringify(result)
        );

        window.location.href = 'booking-confirmation.html';

    } catch (error) {
        alert(error.message);
        confirmButton.disabled = false;
        confirmButton.textContent = 'Confirm Demo Payment';
    }
});

