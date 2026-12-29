import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { API_URL } from '../config.js';

const departments = [
  'Human Resources',
  'Finance',
  'IT',
  'Marketing',
  'Sales',
  'Operations',
];
const statuses = ['Active', 'Inactive', 'On Leave', 'Terminated'];

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  // const url = `http://localhost:3000/api/employee/${id}`;

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/api/employee/${id}`, {
          credentials: 'include',
        });
        const data = await res.json();

        if (!res.ok || !data.employee) {
          throw new Error(data.message || 'Employee not found');
        }

        setEmployee(data.employee);
      } catch (err) {
        setError(err.message);
      }
    }

    load();
  }, [id]);

  function handleChange(e) {
    const { name, value } = e.target;
    setEmployee(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/employee/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employee),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      navigate('/employee');
    } catch (err) {
      setError(err.message);
    }
  }

  if (!employee) return <p>{error || 'Loading...'}</p>;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 w-80 mx-auto mt-6"
    >
      <label>Full name</label>
      <input
        type="text"
        name="fullName"
        value={employee.fullName}
        onChange={handleChange}
        className="border rounded-md p-1"
        required
      />

      <label>Email</label>
      <input
        type="email"
        name="email"
        value={employee.email}
        onChange={handleChange}
        className="border rounded-md p-1"
        required
      />

      <label>Phone number</label>
      <input
        type="tel"
        name="phoneNumber"
        value={employee.phoneNumber}
        onChange={handleChange}
        className="border rounded-md p-1"
        required
      />

      <label>Job title</label>
      <input
        type="text"
        name="jobTitle"
        value={employee.jobTitle}
        onChange={handleChange}
        className="border rounded-md p-1"
        required
      />

      <label>Department</label>
      <select
        name="department"
        value={employee.department}
        onChange={handleChange}
        className="border rounded-md p-1"
        required
      >
        <option value="">Select a department</option>
        {departments.map(dept => (
          <option key={dept} value={dept}>
            {dept}
          </option>
        ))}
      </select>

      <label>Status</label>
      <select
        name="employeeStatus"
        value={employee.employeeStatus}
        onChange={handleChange}
        className="border rounded-md p-1"
        required
      >
        <option value="">Select a status</option>
        {statuses.map(status => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {error && <p className="text-red-600">{error}</p>}

      <button type="submit" className="bg-blue-500 text-white rounded-md p-1">
        Save changes
      </button>
    </form>
  );
}

export default EditEmployee;
