import 'dotenv/config';
import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.post('/', async (req, res) => {
  const { fullName, email, phoneNumber, department, jobTitle, employeeStatus } =
    req.body;

  // Validate required fields
  if (
    !fullName?.trim() ||
    !email?.trim() ||
    !phoneNumber?.trim() ||
    !department?.trim() ||
    !jobTitle?.trim() ||
    !employeeStatus?.trim()
  ) {
    return res.status(400).json({
      message: 'All fields are required',
    });
  }

  // Validate full name
  if (fullName.trim().length < 3) {
    return res.status(400).json({
      message: 'Full name must contain at least 3 characters',
    });
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({
      message: 'Invalid email address',
    });
  }

  // Validate phone number
  const phoneRegex = /^\+?[0-9]{7,15}$/;

  if (!phoneRegex.test(phoneNumber.trim())) {
    return res.status(400).json({
      message: 'Invalid phone number',
    });
  }

  // Validate department
  if (department.trim().length < 2) {
    return res.status(400).json({
      message: 'Department must contain at least 2 characters',
    });
  }

  // Validate job title
  if (jobTitle.trim().length < 2) {
    return res.status(400).json({
      message: 'Job title must contain at least 2 characters',
    });
  }

  // Validate employee status
  const validStatuses = ['Active', 'Inactive', 'On Leave', 'Terminated'];

  if (!validStatuses.includes(employeeStatus.trim())) {
    return res.status(400).json({
      message: 'Invalid employee status',
    });
  }
  try {
    const result = await pool.query(
      `INSERT INTO employees
       (full_name, email, phone_number, department, job_title, employment_status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id,
       full_name AS "fullName",
       email,
       phone_number AS "phoneNumber",
       department,
       job_title AS "jobTitle",
       employment_status AS "employeeStatus"`,
      [
        fullName.trim(),
        email.trim().toLowerCase(),
        phoneNumber.trim(),
        department.trim(),
        jobTitle.trim(),
        employeeStatus.trim(),
      ],
    );

    return res.status(201).json({ employee: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id,
         full_name AS "fullName",
         email,
         phone_number AS "phoneNumber",
         department,
         job_title AS "jobTitle",
         employment_status AS "employeeStatus"
       FROM employees
       ORDER BY id`,
    );

    return res.status(200).json({ employee: result.rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id,
         full_name AS "fullName",
         email,
         phone_number AS "phoneNumber",
         department,
         job_title AS "jobTitle",
         employment_status AS "employeeStatus"
       FROM employees
       WHERE id = $1`,
      [req.params.id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    return res.json({ employee: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM employees WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/:id', async (req, res) => {
  const { fullName, email, phoneNumber, department, jobTitle, employeeStatus } =
    req.body;

  if (
    !fullName?.trim() ||
    !email?.trim() ||
    !phoneNumber?.trim() ||
    !department?.trim() ||
    !jobTitle?.trim() ||
    !employeeStatus?.trim()
  ) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const result = await pool.query(
      `UPDATE employees
       SET full_name = $1,
           email = $2,
           phone_number = $3,
           department = $4,
           job_title = $5,
           employment_status = $6
       WHERE id = $7`,
      [
        fullName.trim(),
        email.trim().toLowerCase(),
        phoneNumber.trim(),
        department.trim(),
        jobTitle.trim(),
        employeeStatus.trim(),
        req.params.id,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    return res.json({ message: 'Employee updated' });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
