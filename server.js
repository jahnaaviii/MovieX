
const express = require('express');
const db = require('./db');

const app = express();

app.use(express.static('public'));

const PORT = 5001;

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


// Start server
app.listen(PORT, () => {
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