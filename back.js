const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const path = require('path');
const app = express();

// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database connection
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root', 
    password: 'Anshgoel@1009', 
    database: 'LOCAL instance MYSQL80'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err);
    } else {
        console.log('Connected to MySQL database.');
    }
});

// Routes
// index 1st page
app.get('/', (req, res) => {
    res.render('index');
});
app.post('/login', (req, res) => {
    const { password,name } = req.body;
    const correctPassword = "YMCA"; 
    if (!name || name.trim() === "") {
        return res.status(400).send("Name cannot be empty. Please enter your name.");
    }
    if (password === correctPassword) {
        res.redirect('/attendance'); 
    } else {
        res.status(401).send('Incorrect password. Access denied.');
    }
});
// to get attendance page
app.get('/attendance', (req, res) => {
    const query =     
       ` SELECT students.id, students.name, attendance_record.date, attendance_record.status
        FROM attendance_record
        JOIN students ON attendance_record.student_id = students.id`;

    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error fetching attendance records.');
        } else {
            const formattedResults = results.map(record => ({
                ...record,
                date: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(record.date))
            }));

            res.render('attendance', { records: formattedResults }); // Render with formatted dates
        }
    });
});
// to get mark attendance page
app.get('/mark-attendance', (req, res) => {
    res.render('mark-attendance'); // Render the mark-attendance.ejs view
});

app.post('/mark-attendance', (req, res) => {
    const { student_id, course_id, date, status } = req.body;

    console.log("Received Data:", req.body); // Debugging: Ensure data is valid

    const query = `INSERT INTO attendance_record (student_id, course_id, date, status)
                   VALUES (?, ?, ?, ?)`;
    db.query(query, [student_id, course_id, date, status], (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error marking attendance.');
        } else {
            res.redirect('/attendance');
        }
    });
});
// to get delete attendance page
app.get('/delete-attendance', (req, res) => {
    const query = `SELECT attendance_record.id, students.name, attendance_record.date, attendance_record.status
                   FROM attendance_record
                   JOIN students ON attendance_record.student_id = students.id`;

    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error fetching attendance records.');
        } else {
            // Pass the records to the EJS view
            res.render('delete-attendance', { records: results });
        }
    });
});
app.post('/delete-attendance', (req, res) => {
    const attendanceId = req.body.attendance_id;
    const query = `DELETE FROM attendance_record WHERE id = ?`;

    db.query(query, [attendanceId], (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error deleting attendance record.');
        } else {
            res.redirect('/attendance');  
        }
    });
});

// Start the server
const PORT = 3306;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});