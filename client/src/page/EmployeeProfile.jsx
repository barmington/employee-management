import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { API_URL } from './config.js';

function EmployeeProfile() {
  const [empById, setEmpById] = useState();
  const { id } = useParams();

  useEffect(() => {
    async function fetchEmpById() {
      try {
        const res = await fetch(`${API_URL}/api/employee/${id}`, {
          credentials: 'include',
        });

        if (!res.ok) {
          throw new Error('Failed to retrieve employee by id');
        }

        const data = await res.json();
        console.log('Employee data', data);
        setEmpById(data.employee);
      } catch (error) {
        console.error(error);
      }
    }

    fetchEmpById();
  }, [id, setEmpById]);

  if (!empById) {
    return <p>Loading ...</p>;
  }

  return (
    <div>
      <h1>{empById.full_name}</h1>
    </div>
  );
}

export default EmployeeProfile;
