import { useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router';

const API = 'http://localhost:3000/api/auth';

function ProtectedRoute() {
  const [auth, setAuth] = useState('checking');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API}/me`, { credentials: 'include' })
      .then(res => setAuth(res.ok ? 'yes' : 'no'))
      .catch(() => setAuth('no'));
  }, []);

  async function logout() {
    try {
      const res = await fetch(`${API}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Logout failed');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error(error);
    }
  }

  if (auth === 'checking') return <p>Loading...</p>;
  if (auth === 'no') return <Navigate to="/login" replace />;

  return (
    <>
      <button
        type="button"
        onClick={logout}
        className="border rounded-md p-1 m-2"
      >
        Log out
      </button>
      <Outlet />
    </>
  );
}

export default ProtectedRoute;
