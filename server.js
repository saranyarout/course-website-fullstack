const express = require('express');
const { Pool } = require('pg'); 
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json()); // This allows your server to read data sent from your HTML forms

app.use(express.static(__dirname));

// Connect to your PostgreSQL Database
const pool = new Pool({
    user: 'postgres',           // Your Postgres username
    host: 'localhost',
    database: 'postgres',      // Your database name
    password: 'password',  // Put your actual Postgres password here!
    port: 5432,
});

pool.connect()
    .then(() => console.log('Connected to PostgreSQL database!'))
    .catch(err => console.error('Database connection failed: ', err.stack));

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

app.post('/api/register', async (req, res) => {
    // 1. Added course_code here
    const { name, email, password, course_code } = req.body;

    try {
        // 2. Updated the SQL query to insert 4 values instead of 3
        const query = 'INSERT INTO users (name, email, password, course_code) VALUES ($1, $2, $3, $4) RETURNING *';
        const values = [name, email, password, course_code];

        await pool.query(query, values);

        res.status(201).json({ message: "User registered successfully!" });

    } catch (err) {
        console.error(err.message);
        if (err.code === '23505') { 
            res.status(400).json({ message: "Email is already registered." });
        } else {
            res.status(500).json({ message: "Server error during registration." });
        }
    }
});

// --- ENDPOINT FOR LOGIN ---
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check if a user with this email and password exists
        const query = 'SELECT * FROM users WHERE email = $1 AND password = $2';
        const values = [email, password];

        const result = await pool.query(query, values);

        if (result.rows.length > 0) {
            res.status(200).json({ message: "Login successful!" });
        } else {
            res.status(401).json({ message: "Invalid email or password." });
        }

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error during login." });
    }
});

// --- ENDPOINT TO FETCH ALL COURSES ---
app.get('/api/courses', async (req, res) => {
    try {
        // Fetch all courses from the database
        const result = await pool.query('SELECT * FROM courses ORDER BY id ASC');
        
        // Send the rows back as JSON
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error while fetching courses." });
    }
});
// --- ENDPOINT FOR CONTACT US MESSAGES ---
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;

    try {
        const query = 'INSERT INTO messages (name, email, message) VALUES ($1, $2, $3)';
        const values = [name, email, message];

        await pool.query(query, values);

        res.status(201).json({ message: "Message sent successfully! We will get back to you soon." });
    } catch (err) {
        console.error("Error saving message:", err.message);
        res.status(500).json({ message: "Server error while sending message." });
    }
});