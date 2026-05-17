const pool = require("../db/connection");
const path = require("path");

// GET /api/v1/assignments — upcoming assignments for the current user
async function list(req, res, next) {
  try {
    let rows;
    if (req.user.role === "lecturer") {
      [rows] = await pool.query(
        `SELECT a.*, c.title AS course_title,
                COUNT(s.id) AS submission_count
           FROM assignments a
           JOIN courses c ON c.id = a.course_id
           LEFT JOIN submissions s ON s.assignment_id = a.id
          WHERE c.lecturer_id = ?
          GROUP BY a.id
          ORDER BY a.due_at ASC`,
        [req.user.id]
      );
    } else {
      [rows] = await pool.query(
        `SELECT a.*, c.title AS course_title,
                s.status AS my_status, s.score AS my_grade
           FROM assignments a
           JOIN courses c ON c.id = a.course_id
           JOIN enrollments e ON e.course_id = c.id AND e.student_id = ?
           LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
          ORDER BY a.due_at ASC`,
        [req.user.id, req.user.id]
      );
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/assignments/:id
async function get(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, c.title AS course_title FROM assignments a
         JOIN courses c ON c.id = a.course_id
        WHERE a.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Assignment not found" });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/assignments/:id/submit  (student, multipart/form-data)
async function submit(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = req.file.path;
    const assignmentId = req.params.id;
    const studentId = req.user.id;

    // Upsert: one submission per (assignment, student)
    await pool.query(
      `INSERT INTO submissions (assignment_id, student_id, file_path, status)
            VALUES (?, ?, ?, 'submitted')
            ON DUPLICATE KEY UPDATE file_path = VALUES(file_path),
                                    status = 'submitted',
                                    submitted_at = UTC_TIMESTAMP()`,
      [assignmentId, studentId, filePath]
    );

    res.status(201).json({ message: "Submission saved" });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/assignments/:assignmentId/submissions/:studentId/grade  (lecturer)
async function grade(req, res, next) {
  try {
    const { grade: gradeVal, feedback } = req.body;
    if (gradeVal === undefined) return res.status(400).json({ error: "grade is required" });

    await pool.query(
      `UPDATE submissions SET score = ?, feedback = ?, status = 'graded'
        WHERE assignment_id = ? AND student_id = ?`,
      [gradeVal, feedback || null, req.params.assignmentId, req.params.studentId]
    );
    res.json({ message: "Graded" });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, get, submit, grade };
