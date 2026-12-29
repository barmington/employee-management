import router from './routes/employeeRoute.js';
import pool from './config/db.js';

router.get('/dashboard/summary', async (req, res) => {
  try {
    const { rows } = await pool.query(`
 SELECT count(*)::int AS total,
 count(*) FILTER (WHERE employment_status='Active')::int AS active,
 count(*) FILTER (WHERE employment_status='Inactive')::int AS inactive,
 count(*) FILTER (WHERE employment_status='On Leave')::int AS leave,
 count(*) FILTER (WHERE employment_status='Terminated')::int AS terminated,
 (SELECT json_agg(d ORDER BY d.n DESC,d.department) FROM
 (SELECT department,count(*)::int AS n FROM employees GROUP BY department) d) AS departments,
 (SELECT json_agg(r ORDER BY r.created_at DESC,r.id DESC) FROM
 (SELECT id,full_name AS "fullName",department,job_title AS "jobTitle",
 employment_status AS "employeeStatus",created_at FROM employees
 WHERE created_at IS NOT NULL ORDER BY created_at DESC,id DESC LIMIT 5) r) AS recent
 FROM employees`);
    res.set('Cache-Control', 'no-store').json(rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Unable to load dashboard statistics.' });
  }
});
