
// Retrieve the selected seats from the previous page
const selectedSeatIds = JSON.parse(
    sessionStorage.getItem('selectedShowSeatIds') || '[]'
);

// Check whether the customer has selected seats
if (selectedSeatIds.length === 0) {
    alert('Please select your seats first.');
    window.location.href = 'seat-selection.html';
}

// Get the booking details form
const bookingDetailsForm = document.getElementById('bookingDetailsForm');

bookingDetailsForm.addEventListener('submit', (event) => {

    event.preventDefault(); // event.preventDefault() stops the form's default submission (which may reload the page),
// allowing JavaScript to handle the form data without refreshing the page.

    // Get the values entered by the customer
    // .textContent: Used to read or change the text inside HTML elements like <p>, <h2> and <div>.
// .value: Used to read or change the value entered or selected in form elements like <input>, <textarea> and <select>.
// Remember: textContent works with displayed element text; value works with form control data.
//.trim removes unwanted spaces at beginning and end
    const guestName = document.getElementById('guestName').value.trim();
    const guestEmail = document.getElementById('guestEmail').value.trim();
    const guestPhone = document.getElementById('guestPhone').value.trim();
    

    // Store customer details temporarily
    const guestDetails = {
        name: guestName,
        email: guestEmail,
        phone: guestPhone
    };

    sessionStorage.setItem(
        'guestDetails',
        JSON.stringify(guestDetails)
    );

    // Move to the payment page
    window.location.href = 'payment.html';
});

// <input type="text" id="guestName" required>, required and pattern provide built-in HTML browser validation; no JavaScript needed.
// required = browser validation | alert() = JavaScript popup.
// Browser validates first; only then does the JavaScript submit event execute.// Browser validates the form BEFORE JavaScript's submit event runs.
// event.preventDefault() stops the form's default submission/reload.