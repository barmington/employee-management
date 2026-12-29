import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function EmployeeForm() {
  const navigate = useNavigate();
  const [employee, setEmployee] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    department: '',
    jobTitle: '',
    employeeStatus: '',
  });

  const departments = [
    'Human Resources',
    'Finance',
    'IT',
    'Marketing',
    'Sales',
    'Operations',
  ];

  const employment_status = ['Active', 'Inactive', 'On Leave', 'Terminated'];

  const handleSubmit = async event => {
    event.preventDefault();

    if (!employee) return; //

    try {
      const res = await fetch('http://localhost:3000/api/employee', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employee),
      });

      const result = await res.json();

      console.log('Todo result:', result);

      if (!res.ok) {
        throw new Error(result.message || 'Failed to create activity');
      }

      //   setEmployee(prev => [...prev, result.todo]);

      setEmployee({
        fullName: '',
        email: '',
        phoneNumber: '',
        department: '',
        jobTitle: '',
        employmentStatus: '',
      });

      navigate('/employee');
    } catch (error) {
      console.error('Error creating activity:', error);
    }
  };

  const handleChange = event => {
    const { name, value } = event.target;

    setEmployee(prev => ({ ...prev, [name]: value }));
  };
  return (
    <div className="flex justify-center p-1 mt-6">
      <form
        onSubmit={handleSubmit}
        className="border-2 w-sm rounded-md bg-blue-100 p-2"
      >
        <div className="flex items-center p-1">
          <div className="w-full pr-1">
            <label htmlFor="fullName" className="font-bold">
              Enter Employee
            </label>
            <input
              className="focus:outline-2 focus:rounded-lg h-7 w-67 bg-white outline-1 rounded-md "
              type="text"
              id="fullName"
              name="fullName"
              placeholder=" Name of Employee"
              value={employee.fullName}
              onChange={handleChange}
            />
          </div>
          <div className="w-full pr-1">
            <label htmlFor="email" className="font-bold">
              Enter email
            </label>
            <input
              className="focus:outline-2 focus:rounded-lg h-7 w-67 bg-white outline-1 rounded-md "
              type="email"
              id="email"
              name="email"
              placeholder=" Employee email"
              value={employee.email}
              onChange={handleChange}
            />
          </div>
          <div className="w-full pr-1">
            <label htmlFor="phoneNumber" className="font-bold">
              Enter Employee
            </label>
            <input
              className="focus:outline-2 focus:rounded-lg h-7 w-67 bg-white outline-1 rounded-md "
              type="text"
              id="phoneNumber"
              name="phoneNumber"
              placeholder=" Phone Number"
              value={employee.phoneNumber}
              onChange={handleChange}
            />
          </div>
          <div className="w-full pr-1">
            <label htmlFor="jobTitle" className="font-bold">
              Enter Employee
            </label>
            <input
              className="focus:outline-2 focus:rounded-lg h-7 w-67 bg-white outline-1 rounded-md "
              type="text"
              id="jobTitle"
              name="jobTitle"
              placeholder=" Phone Number"
              value={employee.jobTitle}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="department">Department</label>
            <select
              id="department"
              name="department"
              value={employee.department}
              onChange={handleChange}
              required
            >
              <option value="" disabled>
                Select a department
              </option>
              {departments.map(dept => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="employeeStatus">Status</label>
            <select
              id="employeeStatus"
              name="employeeStatus"
              value={employee.employeeStatus}
              onChange={handleChange}
              required
            >
              <option value="" disabled>
                Employee Status
              </option>
              {employment_status.map(stat => (
                <option key={stat} value={stat}>
                  {stat}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <button
            type="submit"
            className="w-full border-2 rounded-md bg-green-700 sm:bg-blue-400 sm:w-28 text-white font-bold hover:bg-emerald-600 p-1"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmployeeForm;
