require('dotenv').config();

const express = require('express');
const db = require('./db');
// 1. Import email packages
const nodemailer = require('nodemailer');
const { Resend } = require('resend');
// So your original code has one job: send a booking confirmation email through Gmail SMTP.
// That works on localhost, but Render Free blocks the SMTP connection.
// 1. Nodemailer + Gmail SMTP worked perfectly on localhost.
// 2. After deploying to Render Free, the email connection failed with Connection timeout.
// 3. The reason is that Render Free blocks outgoing SMTP connections.
// 4. We decided to learn both methods:
//    - Localhost: Nodemailer + Gmail SMTP. (lets keep it this way),Nodemailer → Gmail SMTP
//    - Render: HTTPS Email API using Resend.(for render use another meothd HTTPS API, so that we leran both methords),MovieX backend → Resend HTTPS API
const app = express();

// app.use(express.static('public'));
app.use(express.static('public'));
app.use(express.json());//we added this like 

//const PORT = 5001;
const PORT = process.env.PORT || 5001;
// 2. Create Nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
// 3. Verify Gmail SMTP connection
transporter.verify()
    .then(() => {
        console.log('MovieX email server is ready!');
    })
    .catch((error) => {
        console.error('Email connection failed:', error.message);
    });

// 4. Create Resend client
// const resend = new Resend(process.env.RESEND_API_KEY);
const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;//if its no present make it null so no error of that variable not found we delibiratlely didnt benned to put it in our local .env, we have kept it i. envi variabl ein render//Don't add your Resend API key to your local .env yet. Let's keep the two environments separate.

// Check MySQL connection
db.getConnection((err, connection) => {

    if (err) {
        console.error('MySQL connection failed:', err.message);
        return;
    }

    console.log('Connected to MovieX MySQL database!');

    connection.release();

});

// Fetch cities from MySQL
// app.get('/api/cities', (req, res) => {

//     const sql = 'SELECT * FROM cities';

//     db.query(sql, (err, results) => {

//         if (err) {
//             console.error('Database query failed:', err.message);

//             return res.status(500).json({
//                 message: 'Failed to fetch cities'
//             });
//         }

//         res.json(results);

//     });

// });
//or
app.get('/api/cities', async (req, res) => {

try {

    const [results] = await db.promise().query(
        'SELECT * FROM cities'
    );

    res.json(results);

} catch (error) {

    console.error('Database error:', error.message);

    res.status(500).json({
        message: 'Failed to fetch cities'
    });

}

});



app.get('/api/cinemas/:cityId', async (req, res) => {

    try {

        const cityId = req.params.cityId;

        const [results] = await db.promise().query(
            'SELECT * FROM cinemas WHERE city_id = ?',
            [cityId]
        );

        res.json(results);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch cinemas'
        });

    }

});



app.get('/api/screens/:cinemaId', async (req, res) => {

    try {

        const cinemaId = req.params.cinemaId;

        const [results] = await db.promise().query(
            'SELECT * FROM screens WHERE cinema_id = ?',
            [cinemaId]
        );

        res.json(results);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch screens'
        });

    }

});

//retrieves all movies.
app.get('/api/movies', async (req, res) => {

    try {

        const [results] = await db.promise().query(
            'SELECT * FROM movies'
        );

        res.json(results);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch movies'
        });

    }

});

// Get a single movie using its ID, retrieves one specific movie.
app.get('/api/movies/:movieId', async (req, res) => {

    try {

        // Extract movie ID from the URL
        const movieId = req.params.movieId;

        const [results] = await db.promise().query(
            'SELECT * FROM movies WHERE movie_id = ?',
            [movieId]
        );

        // Check whether the movie exists
        if (results.length === 0) {
            return res.status(404).json({
                message: 'Movie not found'
            });
        }

        res.json(results[0]);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch movie'
        });

    }

});

app.get('/api/shows', async (req, res) => {

    try {

        const [results] = await db.promise().query(
            'SELECT * FROM shows'
        );

        res.json(results);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch shows'
        });

    }

});


app.get('/api/shows/:screenId', async (req, res) => {

    try {

        const screenId = req.params.screenId;

        // const [results] = await db.promise().query(
        //     'SELECT * FROM shows WHERE screen_id = ?',
        //     [screenId]
        // );
            const [results] = await db.promise().query(
            `SELECT
                s.*,
                m.title AS movie_title
            FROM shows s
            JOIN movies m
                ON s.movie_id = m.movie_id
            WHERE s.screen_id = ?
            ORDER BY s.start_time`,
            [screenId]
        );

        res.json(results);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch shows'
        });

    }

});


app.get('/api/seats/:showId', async (req, res) => {

    try {

        const showId = req.params.showId;

        const [results] = await db.promise().query(

            `SELECT
                ss.show_seat_id,
                ss.show_id,
                s.row_label,
                s.seat_number,
                s.seat_type,
                ss.seat_status,
                ss.ticket_price

            FROM show_seats ss

            JOIN seats s
                ON ss.seat_id = s.seat_id

            WHERE ss.show_id = ?`,

            [showId]

        );

        res.json(results);

    } catch (error) {

        console.error('Database error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch seats'
        });

    }

});


app.post('/api/bookings/confirm-demo-payment', async (req, res) => {

    const {
        guestDetails,
        selectedSeatIds,
        selectedShowId,
        paymentMethod
    } = req.body;

    // Validate incoming information
    if (
        !guestDetails ||
        !guestDetails.name?.trim() ||
        !guestDetails.email?.trim() ||
        !/^\d{10}$/.test(guestDetails.phone || '') ||
        !Array.isArray(selectedSeatIds) ||
        selectedSeatIds.length === 0 ||
        !Number.isInteger(Number(selectedShowId)) ||
        !['UPI', 'CARD', 'NET_BANKING'].includes(paymentMethod)
    ) {
        return res.status(400).json({
            message: 'Invalid booking information'
        });
    }

    const showId = Number(selectedShowId);
    const seatIds = selectedSeatIds.map(Number);

    if (
        seatIds.some(id => !Number.isInteger(id) || id <= 0) ||
        new Set(seatIds).size !== seatIds.length
    ) {
        return res.status(400).json({
            message: 'Invalid seat selection'
        });
    }

    let connection;
    let transactionStarted = false;

    try {

        connection = await db.promise().getConnection();

        // Start MySQL transaction
        await connection.beginTransaction();
        transactionStarted = true;

        // Lock selected seats and check availability
        const [seats] = await connection.query(
            `SELECT show_seat_id, ticket_price, seat_status
             FROM show_seats
             WHERE show_id = ?
             AND show_seat_id IN (?)
             FOR UPDATE`,//FOR UPDATE locks the selected database rows until the transaction finishes.
            [showId, seatIds]
        );

        // Check whether all requested seats exist and are available
        if (
            seats.length !== seatIds.length ||
            seats.some(seat => seat.seat_status !== 'AVAILABLE')
        ) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(409).json({
                message: 'One or more selected seats are unavailable. Please select again.'
            });
        }

        // Calculate total using database prices
        const totalAmount = seats.reduce(
            (total, seat) => total + Number(seat.ticket_price),
            0
        );

        // Create booking record
        const [bookingResult] = await connection.query(
            `INSERT INTO bookings
            (user_id, show_id, total_amount, booking_status,
             guest_name, guest_email, guest_phone,
             payment_method, payment_status)
            VALUES (NULL, ?, ?, 'CONFIRMED', ?, ?, ?, ?, 'SUCCESS')`,
            [
                showId,
                totalAmount,
                guestDetails.name.trim(),
                guestDetails.email.trim(),
                guestDetails.phone,
                paymentMethod
            ]
        );

        const bookingId = bookingResult.insertId;

        // Create booking-seat records
        const bookingSeatData = seats.map(seat => [
            bookingId,
            seat.show_seat_id,
            seat.ticket_price
        ]);

        await connection.query(
            `INSERT INTO booking_seats
            (booking_id, show_seat_id, ticket_price)
            VALUES ?`,
            [bookingSeatData]
        );

        // Mark selected seats as booked
        const [updateResult] = await connection.query(
            `UPDATE show_seats
             SET seat_status = 'BOOKED'
             WHERE show_id = ?
             AND show_seat_id IN (?)
             AND seat_status = 'AVAILABLE'`,
            [showId, seatIds]
        );

        if (updateResult.affectedRows !== seatIds.length) {
            throw new Error('Could not update all selected seats');
        }

        // Save all changes together
        await connection.commit();
        transactionStarted = false;

  // Send booking confirmation email
try {
//     await transporter.sendMail({
//         from: `"MovieX" <${process.env.EMAIL_USER}>`,
//         to: guestDetails.email.trim(),
//         subject: 'Your MovieX Booking is Confirmed!',

//         text: `
// Hello ${guestDetails.name},

// Your MovieX booking has been confirmed!

// Booking ID: ${bookingId}
// Show ID: ${showId}
// Selected Seat IDs: ${seatIds.join(', ')}
// Total Amount: ₹${totalAmount}
// Payment Method: ${paymentMethod}
// Payment Status: SUCCESS

// Thank you for booking with MovieX!
//         `,

//         html: `
//             <h2>Your MovieX Booking is Confirmed!</h2>
//             <p>Hello ${guestDetails.name},</p>
//             <p>Your booking was successful.</p>
//             <p><strong>Booking ID:</strong> ${bookingId}</p>
//             <p><strong>Show ID:</strong> ${showId}</p>
//             <p><strong>Seat IDs:</strong> ${seatIds.join(', ')}</p>
//             <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
//             <p><strong>Payment Method:</strong> ${paymentMethod}</p>
//             <p><strong>Payment Status:</strong> SUCCESS</p>
//             <p>Thank you for booking with MovieX!</p>
//         `
//     });

//     console.log('Booking confirmation email sent!');
 const emailText = `
Hello ${guestDetails.name},

Your MovieX booking has been confirmed!

Booking ID: ${bookingId}
Show ID: ${showId}
Selected Seat IDs: ${seatIds.join(', ')}
Total Amount: ₹${totalAmount}
Payment Method: ${paymentMethod}
Payment Status: SUCCESS

Thank you for booking with MovieX!
Need to cancel your booking?

Visit this link:
https://moviex-oi81.onrender.com/cancel-ticket.html
    `;

    const emailHtml = `
        <h2>Your MovieX Booking is Confirmed!</h2>
        <p>Hello ${guestDetails.name},</p>
        <p>Your booking was successful.</p>
        <p><strong>Booking ID:</strong> ${bookingId}</p>
        <p><strong>Show ID:</strong> ${showId}</p>
        <p><strong>Seat IDs:</strong> ${seatIds.join(', ')}</p>
        <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
        <p><strong>Payment Method:</strong> ${paymentMethod}</p>
        <p><strong>Payment Status:</strong> SUCCESS</p>
        <p>Thank you for booking with MovieX!</p>

        <p>
    Need to cancel your booking?
    <a href="https://moviex-oi81.onrender.com/cancel-ticket.html">
        Click here to cancel your ticket.
    </a>
</p>
    `;

    if (process.env.EMAIL_MODE === 'smtp') {

        await transporter.sendMail({
            from: `"MovieX" <${process.env.EMAIL_USER}>`,
            to: guestDetails.email.trim(),
            subject: 'Your MovieX Booking is Confirmed!',
            text: emailText,
            html: emailHtml
        });

    } else if (process.env.EMAIL_MODE === 'api') {

        const { data, error } = await resend.emails.send({
            from: 'MovieX <onboarding@resend.dev>',//we're using Resend's testing sender rather than your Gmail address. resend.dev is a domain provided by Resend for testing purposes. It allows you to send emails without needing to verify your own domain or email address. This is useful for development and testing, but in production, you would typically use your own verified email address. so we cant use our email here, if we want to use our email we have to verify domain ig.
            to: [guestDetails.email.trim()],
            subject: 'Your MovieX Booking is Confirmed!',
            text: emailText,
            html: emailHtml
        });

        if (error) {
            throw new Error(error.message);
        }

        console.log('Resend email ID:', data.id);

    } else {
        throw new Error('Invalid EMAIL_MODE configuration');
    }

    console.log('Booking confirmation email sent!');

    
} catch (emailError) {
    console.error('Email sending failed:', emailError.message);
}      

        res.status(201).json({
            message: 'Booking confirmed successfully!',
            bookingId,
            showId,
            selectedSeatIds: seatIds,
            totalAmount,
            paymentMethod,
            paymentStatus: 'SUCCESS',
            bookingStatus: 'CONFIRMED',
            guestDetails
        });

    } catch (error) {

        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Booking error:', error.message);

        res.status(500).json({
            message: 'Failed to confirm booking'
        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

});


app.post('/api/bookings/cancel', async (req, res) => {
    const { bookingId, guestEmail } = req.body;

    // Validate the input
    if (
        !Number.isInteger(Number(bookingId)) ||
        Number(bookingId) <= 0 ||
        typeof guestEmail !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: 'Please enter a valid booking ID and email.'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await db.promise().getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // Find the booking and verify its owner and show time
        const [bookings] = await connection.query(
            `SELECT
                b.booking_id,
                b.guest_name,
                b.guest_email,
                b.booking_status,
                b.payment_method,
                b.payment_status,
                s.start_time,
                (s.start_time > NOW()) AS can_cancel
             FROM bookings b
             JOIN shows s ON b.show_id = s.show_id
             WHERE b.booking_id = ?
             AND LOWER(b.guest_email) = LOWER(?)
             FOR UPDATE`,
            [Number(bookingId), guestEmail.trim()]
        );

        if (bookings.length === 0) {
            const error = new Error(
                'Booking not found. Check your booking ID and email.'
            );
            error.statusCode = 404;
            throw error;
        }

        const booking = bookings[0];

        if (booking.booking_status !== 'CONFIRMED') {
            const error = new Error(
                booking.booking_status === 'CANCELLED'
                    ? 'This booking has already been cancelled.'
                    : 'Only confirmed bookings can be cancelled.'
            );
            error.statusCode = 409;
            throw error;
        }

        if (!booking.can_cancel) {
            const error = new Error(
                'This ticket cannot be cancelled because the show has already started.'
            );
            error.statusCode = 409;
            throw error;
        }

        // Find and lock all seats belonging to this booking
        const [seats] = await connection.query(
            `SELECT
                ss.show_seat_id,
                ss.seat_status
             FROM booking_seats bs
             JOIN show_seats ss
                ON bs.show_seat_id = ss.show_seat_id
             WHERE bs.booking_id = ?
             FOR UPDATE`,
            [booking.booking_id]
        );

        if (seats.length === 0) {
            const error = new Error(
                'No seats were found for this booking.'
            );
            error.statusCode = 409;
            throw error;
        }

        if (seats.some(seat => seat.seat_status !== 'BOOKED')) {
            const error = new Error(
                'One or more seats are no longer booked. Please contact support.'
            );
            error.statusCode = 409;
            throw error;
        }

        const seatIds = seats.map(seat => seat.show_seat_id);

        // Release the booked seats
        const [seatUpdate] = await connection.query(
            `UPDATE show_seats
             SET seat_status = 'AVAILABLE'
             WHERE show_seat_id IN (?)
             AND seat_status = 'BOOKED'`,
            [seatIds]
        );

        if (seatUpdate.affectedRows !== seatIds.length) {
            const error = new Error(
                'Could not release all seats. Please try again.'
            );
            error.statusCode = 409;
            throw error;
        }

        // Mark the booking as cancelled
        await connection.query(
            `UPDATE bookings
             SET booking_status = 'CANCELLED'
             WHERE booking_id = ?`,
            [booking.booking_id]
        );

        await connection.commit();
        transactionStarted = false;

        // Send cancellation email after the transaction commits
        try {
            const emailText = `
Hello ${booking.guest_name},

Your MovieX booking #${booking.booking_id} has been cancelled successfully.

The seats have been released and are available for booking again.

Note: MovieX uses simulated payments. No real payment or refund was processed.

Thank you,
MovieX Team
            `;

            const emailHtml = `
                <h2>MovieX Booking Cancelled</h2>
                <p>Hello ${booking.guest_name},</p>
                <p>Your booking <strong>#${booking.booking_id}</strong>
                has been cancelled successfully.</p>
                <p>Your seats are now available for booking again.</p>
                <p><strong>Note:</strong> This project uses simulated
                payments. No real payment or refund was processed.</p>
                <p>Thank you,<br>MovieX Team</p>
            `;

            if (process.env.EMAIL_MODE === 'smtp') {
                await transporter.sendMail({
                    from: `"MovieX" <${process.env.EMAIL_USER}>`,
                    to: booking.guest_email,
                    subject: 'Your MovieX Booking Has Been Cancelled',
                    text: emailText,
                    html: emailHtml
                });

            } else if (process.env.EMAIL_MODE === 'api') {
                const { data, error } = await resend.emails.send({
                    from: 'MovieX <onboarding@resend.dev>',
                    to: [booking.guest_email],
                    subject: 'Your MovieX Booking Has Been Cancelled',
                    text: emailText,
                    html: emailHtml
                });

                if (error) {
                    throw new Error(error.message);
                }

                console.log('Cancellation email ID:', data.id);

            } else {
                throw new Error('Invalid EMAIL_MODE configuration');
            }

            console.log('Cancellation email sent!');

        } catch (emailError) {
            console.error(
                'Cancellation email failed:',
                emailError.message
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Your ticket has been cancelled successfully.',
            bookingId: booking.booking_id,
            releasedSeats: seatIds.length
        });

    } catch (error) {
        if (transactionStarted && connection) {
            await connection.rollback();
        }

        console.error('Ticket cancellation error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Something went wrong while cancelling your ticket.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});


// Start server
// app.listen(PORT, () => {
//     console.log(`MovieX server running on port ${PORT}`);
// });
app.listen(PORT, '0.0.0.0', () => {
    console.log(`MovieX server running on port ${PORT}`);
});




// const express = require('express');
// const db = require('./db');

// const app = express();
// app.use(express.static('public'));

// const PORT = 5001;
// db.getConnection((err, connection) => {

//     if (err) {
//         console.error('MySQL connection failed:', err.message);
//         return;
//     }

//     console.log('Connected to MovieX MySQL database!');

//     connection.release();

// });

// app.get('/', (req, res) => {
//     res.send('Welcome to MovieX Backend!');
//     //http://localhost:5001
// });

// app.listen(PORT, () => {
//     console.log(`MovieX server running on port ${PORT}`);
// });

// app.get('/api/cities', (req, res) => {

//     const cities = [
//         { id: 1, name: 'Hyderabad' },
//         { id: 2, name: 'Mumbai' },
//         { id: 3, name: 'Bengaluru' }
//     ];

//     res.json(cities);
// // http://localhost:5001/api/cities
// });