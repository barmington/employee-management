import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { API_URL } from '..config.js';

function Employee() {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');

  const departments = [
    'Human Resources',
    'Finance',
    'IT',
    'Marketing',
    'Sales',
    'Operations',
  ];
  const statuses = ['Active', 'Inactive', 'On Leave', 'Terminated'];
  const term = search.trim().toLowerCase();

  const filteredStaff = staff.filter(emp => {
    const matchesSearch =
      emp.fullName?.toLowerCase().includes(term) ||
      emp.email?.toLowerCase().includes(term);

    const matchesDepartment = !department || emp.department === department;

    const matchesStatus = !status || emp.employeeStatus === status;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  async function handleDelete(id) {
    if (!window.confirm('Delete this employee?')) return;

    try {
      const res = await fetch(`${API_URL}/api/employee/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setStaff(prev => prev.filter(emp => emp.id !== id));
    } catch (error) {
      console.error(error);
    }
  }
  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await fetch(`${API_URL}/api/employee`, {
          credentials: 'include',
        });
        const data = await res.json();
        console.table(data.employee);
        console.log('Employee data', data);

        if (!res.ok) {
          throw new Error(data.message);
        }

        setStaff(data.employee);
      } catch (error) {
        console.error(error);
      }
    };

    fetchEmployee();
  }, []);
  return (
    <div>
      <input
        type="search"
        aria-label="Search by name or email"
        placeholder="Search by name or email"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="border rounded-md p-1 m-2"
      />
      <select
        aria-label="Filter by department"
        value={department}
        onChange={e => setDepartment(e.target.value)}
        className="border rounded-md p-1 m-2"
      >
        <option value="">All departments</option>
        {departments.map(dept => (
          <option key={dept} value={dept}>
            {dept}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by employment status"
        value={status}
        onChange={e => setStatus(e.target.value)}
        className="border rounded-md p-1 m-2"
      >
        <option value="">All statuses</option>
        {statuses.map(item => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {filteredStaff.map(emp => (
        <div key={emp.id}>
          <h2>{emp.fullName}</h2>
          <p>{emp.email}</p>
          <p>{emp.employeeStatus}</p>
          <button
            type="button"
            onClick={() => handleDelete(emp.id)}
            className="text-red-600 border rounded-md px-2"
          >
            Delete
          </button>
          <Link to={`/employee/${emp.id}/edit`} className="text-blue-600 mr-2">
            Edit
          </Link>
        </div>
      ))}

      {filteredStaff.length === 0 && <p>No employees found</p>}
    </div>
  );
}
export default Employee;
