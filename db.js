require('dotenv').config();

const mysql = require('mysql2');

let dbConfig;
// So currently:
// - Localhost → TiDB Cloud
// - Render → TiDB Cloud

if (process.env.DB_MODE === 'tidb') {

    // TiDB Cloud connection
    dbConfig = {
        host: process.env.TIDB_HOST,
        user: process.env.TIDB_USER,
        password: process.env.TIDB_PASSWORD,
        database: process.env.TIDB_DATABASE,
        port: Number(process.env.TIDB_PORT),
        ssl: {
            minVersion: 'TLSv1.2'
        },
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    };

} else {

    // Local MySQL connection
    dbConfig = {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: Number(process.env.DB_PORT),
        allowPublicKeyRetrieval: true,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    };

}

const pool = mysql.createPool(dbConfig);

module.exports = pool;
// require('dotenv').config();

// const mysql = require('mysql2');

// const pool = mysql.createPool({

//     host: process.env.DB_HOST,

//     user: process.env.DB_USER,

//     password: process.env.DB_PASSWORD,

//     database: process.env.DB_NAME,

//     port: process.env.DB_PORT,

//     allowPublicKeyRetrieval: true,

//     waitForConnections: true,

//     connectionLimit: 10,

//     queueLimit: 0

// });

// module.exports = pool;







//;;;;;;;;
// require('dotenv').config();

// const mysql = require('mysql2');

// const pool = mysql.createPool({

//     host: process.env.DB_HOST,

//     user: process.env.DB_USER,

//     password: process.env.DB_PASSWORD,

//     database: process.env.DB_NAME,

//     port: process.env.DB_PORT,

//     waitForConnections: true,

//     connectionLimit: 10,

//     queueLimit: 0

// });

// module.exports = pool;
