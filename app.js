const express = require('express');

const db = require('./db');

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get('/api/students', async (req, res) => {

    try {

        const [rows] = await db.query(
            'SELECT * FROM students'
        );

        res.status(200).json(rows);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

app.get('/api/students/:id', async (req, res) => {

    try {

        const id = req.params.id;

        const [rows] = await db.query(
            'SELECT * FROM students WHERE student_id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json(rows[0]);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

app.post('/api/students', async (req, res) => {

    try {

        const {
            student_name,
            email,
            department
        } = req.body;

        if (!student_name || !email) {
            return res.status(400).json({
                message: 'Student name and email are required'
            });
        }

        const [result] = await db.query(
            `INSERT INTO students
            (student_name, email, department)
            VALUES (?, ?, ?)`,
            [student_name, email, department || null]
        );

        res.status(201).json({
            message: 'Student added successfully',
            student_id: result.insertId
        });

    } catch (error) {

        const status = error.code === 'ER_DUP_ENTRY' ? 409 : 500;

        res.status(status).json({
            message: error.code === 'ER_DUP_ENTRY'
                ? 'Email already exists'
                : error.message
        });

    }

});

app.get('/api/courses', async (req, res) => {

    try {

        const [rows] = await db.query(
            'SELECT * FROM courses'
        );

        res.status(200).json(rows);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

app.get('/api/courses/:id', async (req, res) => {

    try {

        const [rows] = await db.query(
            'SELECT * FROM courses WHERE course_id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        res.status(200).json(rows[0]);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

app.post('/api/courses', async (req, res) => {

    try {

        const {
            course_name,
            course_code,
            credits
        } = req.body;

        if (!course_name || !course_code) {
            return res.status(400).json({
                message: 'Course name and course code are required'
            });
        }

        const [result] = await db.query(
            `INSERT INTO courses
            (course_name, course_code, credits)
            VALUES (?, ?, ?)`,
            [course_name, course_code, credits || null]
        );

        res.status(201).json({
            message: 'Course added successfully',
            course_id: result.insertId
        });

    } catch (error) {

        const status = error.code === 'ER_DUP_ENTRY' ? 409 : 500;

        res.status(status).json({
            message: error.code === 'ER_DUP_ENTRY'
                ? 'Course code already exists'
                : error.message
        });

    }

});

app.get('/api/enrollments', async (req, res) => {

    try {

        const [rows] = await db.query(`

            SELECT
                e.enrollment_id,
                s.student_name,
                s.email,
                c.course_name,
                c.course_code,
                e.enrollment_date,
                e.status

            FROM enrollments e

            JOIN students s
            ON e.student_id = s.student_id

            JOIN courses c
            ON e.course_id = c.course_id

        `);

        res.status(200).json(rows);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

app.get('/api/enrollments/:id', async (req, res) => {

    try {

        const [rows] = await db.query(`

            SELECT
                e.enrollment_id,
                s.student_name,
                s.email,
                c.course_name,
                c.course_code,
                e.enrollment_date,
                e.status

            FROM enrollments e

            JOIN students s
            ON e.student_id = s.student_id

            JOIN courses c
            ON e.course_id = c.course_id

            WHERE e.enrollment_id = ?

        `, [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        res.status(200).json(rows[0]);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

app.post('/api/enrollments', async (req, res) => {

    try {

        const {
            student_id,
            course_id
        } = req.body;

        if (!student_id || !course_id) {
            return res.status(400).json({
                message: 'Student ID and Course ID are required'
            });
        }

        const [result] = await db.query(

            `INSERT INTO enrollments
            (student_id, course_id)
            VALUES (?, ?)`

            , [student_id, course_id]

        );

        res.status(201).json({
            message: 'Student enrolled successfully',
            enrollment_id: result.insertId,
            student_id: student_id,
            course_id: course_id
        });

    } catch (error) {

        let status = 500;
        let message = error.message;

        if (error.code === 'ER_DUP_ENTRY') {
            status = 409;
            message = 'Student is already enrolled in this course';
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            status = 400;
            message = 'Invalid student ID or course ID';
        }

        res.status(status).json({
            message: message
        });

    }

});

app.put('/api/enrollments/:id', async (req, res) => {

    try {

        const {
            student_id,
            course_id,
            status
        } = req.body;

        if (!student_id || !course_id || !status) {
            return res.status(400).json({
                message: 'Student ID, Course ID and status are required'
            });
        }

        const [result] = await db.query(

            `UPDATE enrollments

            SET student_id = ?,
                course_id = ?,
                status = ?

            WHERE enrollment_id = ?`,

            [student_id, course_id, status, req.params.id]

        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        res.status(200).json({
            message: 'Enrollment updated successfully'
        });

    } catch (error) {

        let statusCode = 500;
        let message = error.message;

        if (error.code === 'ER_DUP_ENTRY') {
            statusCode = 409;
            message = 'This student is already enrolled in this course';
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            statusCode = 400;
            message = 'Invalid student ID or course ID';
        }

        res.status(statusCode).json({
            message: message
        });

    }

});

app.delete('/api/enrollments/:id', async (req, res) => {

    try {

        const [result] = await db.query(

            'DELETE FROM enrollments WHERE enrollment_id = ?',

            [req.params.id]

        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        res.status(200).json({
            message: 'Enrollment deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


app.get('/', (req, res) => {
    res.send('Course Enrollment API is running');
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});