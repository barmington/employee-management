import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="flex flex-col items-center mt-10">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="my-2">Page not found</p>
      <Link to="/api/employee" className="text-blue-600 underline">
        Back to employees
      </Link>
    </div>
  );
}

export default NotFound;
