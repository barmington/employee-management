import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { API_URL } from '../config.js';

const departments = [
  'Human Resources',
  'Finance',
  'IT',
  'Marketing',
  'Sales',
  'Operations',
];

function StatCard({ title, value, color }) {
  return (
    <div className={`rounded-md p-4 text-white ${color}`}>
      <p>{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

function Dashboard() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchStaff() {
      try {
        const res = await fetch(`${API_URL}/api/employee`, {
          credentials: 'include',
        });
        const data = await res.json();

        if (!res.ok) throw new Error(data.message);

        setStaff(data.employee);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchStaff();
  }, []);

  function countStatus(status) {
    return staff.filter(emp => emp.employeeStatus === status).length;
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <StatCard title="Total" value={staff.length} color="bg-blue-600" />
        <StatCard
          title="Active"
          value={countStatus('Active')}
          color="bg-green-700"
        />
        <StatCard
          title="Inactive"
          value={countStatus('Inactive')}
          color="bg-gray-600"
        />
        <StatCard
          title="On Leave"
          value={countStatus('On Leave')}
          color="bg-amber-700"
        />
        <StatCard
          title="Terminated"
          value={countStatus('Terminated')}
          color="bg-red-700"
        />
      </div>

      <h2 className="text-xl font-bold mt-6 mb-2">Employees by department</h2>

      {departments.map(dept => {
        const count = staff.filter(emp => emp.department === dept).length;
        const width = staff.length ? (count / staff.length) * 100 : 0;

        return (
          <div key={dept} className="mb-3">
            <div className="flex justify-between">
              <span>{dept}</span>
              <span>{count}</span>
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}

      <Link to="/employee" className="text-blue-600 underline">
        View all employees
      </Link>
    </div>
  );
}

export default Dashboard;
