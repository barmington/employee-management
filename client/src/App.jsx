import { Routes, Route } from 'react-router-dom';
import Dashboard from './page/Dashboard';
import Employee from './page/Employee';
import EmployeeForm from './component/EmployeeForm';
import SingleEmployee from './page/SingleEmployee';
import PageNotFound from './page/PageNotFound';
import ProtectedRoute from './component/ProtectedRoute';
import Login from './component/Login';
import EditEmployee from './component/EditEmployee';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employee/:id/edit" element={<EditEmployee />} />
        <Route path="/employee" element={<Employee />} />
        <Route path="/employee/:id" element={<SingleEmployee />} />
        <Route path="/staff_form" element={<EmployeeForm />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

export default App;
