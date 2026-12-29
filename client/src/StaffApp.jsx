import { useEffect, useState, useRef } from 'react';
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  matchPath,
} from 'react-router-dom';
import {
  Users,
  LayoutDashboard,
  UserPlus,
  UserCheck,
  UserMinus,
  CalendarDays,
  LogOut,
  Trash2,
  Pencil,
  ArrowRight,
  LoaderCircle,
  CircleCheck,
  CircleAlert,
  X,
  Layers,
  Building2,
} from 'lucide-react';
import '@fontsource-variable/inter';
import './style.css';
import { API_URL } from './config.js';

const statuses = ['Active', 'Inactive', 'On Leave', 'Terminated'];
const fields = {
  fullName: 'Full name',
  email: 'Email address',
  phoneNumber: 'Phone number',
  department: 'Department',
  jobTitle: 'Job title',
  employeeStatus: 'Employment status',
};
async function api(path, method = 'GET', body) {
  const response = await fetch(`${API_URL}/api/` + path, {
    credentials: 'include',
    cache: 'no-store',
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw Object.assign(
      new Error(data.message || 'Request failed. Please try again.'),
      { status: response.status },
    );
  return data;
}
function Busy() {
  return <LoaderCircle className="spin" aria-label="Loading" />;
}
export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [toast, notify] = useState(null);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => notify(null), 4500);
      return () => clearTimeout(id);
    }
  }, [toast]);
  return (
    <>
      <Page key={pathname} path={pathname} go={navigate} notify={notify} />
      {toast && (
        <div role="status" className="toast">
          <CircleCheck />
          {toast}
          <button aria-label="Dismiss" onClick={() => notify(null)}>
            <X />
          </button>
        </div>
      )}
    </>
  );
}
function Page({ path, go, notify }) {
  const login = path === '/login',
    home = path === '/' || path === '/dashboard',
    list = path === '/employee',
    add = path === '/staff_form';
  const edit = matchPath('/employee/:id/edit', path);
  const id = (edit || matchPath('/employee/:id', path))?.params.id;
  const [data, set] = useState(null),
    [error, fail] = useState(''),
    [busy, work] = useState(''),
    [target, select] = useState(null);
  const dialog = useRef();
  useEffect(() => {
    let live = true;
    if (!login)
      api(
        home
          ? 'employee/dashboard/summary'
          : list
            ? 'employee'
            : id
              ? 'employee/' + encodeURIComponent(id)
              : 'auth/me',
      )
        .then(d => {
          if (live) set(d);
        })
        .catch(e => {
          if (live)
            e.status === 401
              ? go('/login', { replace: true })
              : fail(e.message);
        });
    return () => {
      live = false;
    };
  }, [path, go]);
  useEffect(() => {
    if (target) dialog.current.showModal();
  }, [target]);
  async function mutate(action, endpoint, method, message, to, body) {
    if (busy) return;
    work(action);
    fail('');
    try {
      await api(endpoint, method, body);
      notify(message);
      if (to) go(to, { replace: true });
      else {
        set({ employee: data.employee.filter(e => e.id !== target.id) });
        select(null);
      }
    } catch (e) {
      if (e.status === 401 && !login) go('/login', { replace: true });
      else fail(e.message);
    } finally {
      work('');
    }
  }
  function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (login)
      return mutate(
        'save',
        'auth/login',
        'POST',
        'Signed in',
        '/dashboard',
        body,
      );
    for (const k in body) body[k] = body[k].trim();
    mutate(
      'save',
      edit ? 'employee/' + id : 'employee',
      edit ? 'PUT' : 'POST',
      edit ? 'Employee updated' : 'Employee registered',
      '/employee',
      body,
    );
  }
  const alert = error && (
    <p role="alert">
      <CircleAlert />
      {error}
    </p>
  );
  const save = (
    <button className="primary" disabled={!!busy}>
      {busy === 'save' && <Busy />}
      {login ? 'Sign in' : edit ? 'Save changes' : 'Register employee'}
    </button>
  );
  const logo = (
    <strong>
      <Layers />
      Staffroom
    </strong>
  );
  if (login)
    return (
      <main className="login">
        <form onSubmit={submit}>
          {logo}
          <h1>Admin sign in</h1>
          <label>
            Email address
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" required />
          </label>
          {alert}
          {save}
        </form>
      </main>
    );
  const emp = data?.employee;
  return (
    <>
      <aside>
        {logo}
        <nav>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => (isActive || home ? 'active' : '')}
          >
            <LayoutDashboard />
            Dashboard
          </NavLink>
          <NavLink to="/employee">
            <Users />
            Employees
          </NavLink>
        </nav>
        <button
          aria-label="Log out"
          disabled={!!busy}
          onClick={() =>
            mutate('logout', 'auth/logout', 'POST', 'Signed out', '/login')
          }
        >
          {busy === 'logout' ? <Busy /> : <LogOut />}
          <span>Log out</span>
        </button>
      </aside>
      <main>
        <header>
          <div>
            <small>PEOPLE MANAGEMENT</small>
            <h1>
              {home
                ? 'Dashboard'
                : list
                  ? 'Employees'
                  : add
                    ? 'Register employee'
                    : edit
                      ? 'Edit employee'
                      : id
                        ? 'Employee profile'
                        : 'Page not found'}
            </h1>
          </div>
          {(home || list) && (
            <Link className="primary" to="/staff_form">
              <UserPlus />
              Register employee
            </Link>
          )}
        </header>
        {!target && alert}
        {!data ? (
          error ? (
            <button onClick={() => location.reload()}>Try again</button>
          ) : (
            <p role="status">
              <Busy />
              Loading…
            </p>
          )
        ) : home ? (
          <Dashboard d={data} />
        ) : list ? (
          <Directory
            staff={emp}
            select={e => {
              fail('');
              select(e);
            }}
          />
        ) : add || edit ? (
          <form onSubmit={submit}>
            <div className="fields">
              {Object.entries(fields).map(([name, title]) => (
                <label key={name}>
                  {title}
                  {name === 'employeeStatus' ? (
                    <select name={name} defaultValue={emp?.[name] || 'Active'}>
                      {statuses.map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={name}
                      required
                      defaultValue={emp?.[name]}
                      type={
                        name === 'email'
                          ? 'email'
                          : name === 'phoneNumber'
                            ? 'tel'
                            : 'text'
                      }
                      pattern={
                        name === 'phoneNumber' ? '[+]?[0-9]{7,15}' : undefined
                      }
                      list={name === 'department' ? 'departments' : undefined}
                    />
                  )}
                </label>
              ))}
            </div>
            <datalist id="departments">
              {[
                'Human Resources',
                'Finance',
                'IT',
                'Marketing',
                'Sales',
                'Operations',
              ].map(s => (
                <option key={s}>{s}</option>
              ))}
            </datalist>
            <footer>
              <Link to="/employee">Cancel</Link>
              {save}
            </footer>
          </form>
        ) : id ? (
          <section>
            <Person e={emp} />
            <dl className="fields">
              {Object.entries(fields).map(([key, title]) => (
                <div key={key}>
                  <dt>{title}</dt>
                  <dd>{emp[key]}</dd>
                </div>
              ))}
            </dl>
            <footer>
              <Link to="/employee">All employees</Link>
              <Link className="primary" to={path + '/edit'}>
                <Pencil />
                Edit employee
              </Link>
            </footer>
          </section>
        ) : (
          <Link to="/dashboard">Return to dashboard</Link>
        )}
      </main>
      {target && (
        <dialog
          ref={dialog}
          aria-labelledby="confirm"
          onCancel={e => {
            e.preventDefault();
            if (!busy) {
              select(null);
              fail('');
            }
          }}
        >
          <Trash2 className="danger" />
          <h2 id="confirm">Delete employee?</h2>
          <p>
            This permanently deletes <b>{target.fullName}</b> ({target.email}).
            This action cannot be undone.
          </p>
          {alert}
          <footer>
            <button
              disabled={!!busy}
              onClick={() => {
                select(null);
                fail('');
              }}
            >
              Cancel
            </button>
            <button
              disabled={!!busy}
              className="remove"
              onClick={() =>
                mutate(
                  'delete',
                  'employee/' + target.id,
                  'DELETE',
                  'Employee deleted',
                )
              }
            >
              {busy && <Busy />}Delete employee
            </button>
          </footer>
        </dialog>
      )}
    </>
  );
}
function Person({ e }) {
  return (
    <Link className="person" to={'/employee/' + e.id}>
      <i>
        {e.fullName
          .split(/\s+/)
          .slice(0, 2)
          .map(w => w[0])
          .join('')}
      </i>
      <div>
        {e.fullName}
        <sub>{e.jobTitle}</sub>
      </div>
    </Link>
  );
}
function Status({ e }) {
  return (
    <span className={'badge s' + statuses.indexOf(e.employeeStatus)}>
      {e.employeeStatus}
    </span>
  );
}
function Dashboard({ d }) {
  return (
    <>
      <div className="stats">
        {[
          ['Total employees', d.total, Users],
          ['Active', d.active, UserCheck],
          ['Inactive', d.inactive, UserMinus],
          ['On leave', d.leave, CalendarDays],
        ].map(([label, value, Icon]) => (
          <article key={label}>
            <Icon />
            {label}
            <b>{value}</b>
          </article>
        ))}
      </div>
      <div className="columns">
        <section>
          <h2>Recently registered</h2>
          {d.recent?.map(e => (
            <div className="row" key={e.id}>
              <Person e={e} />
              <time>
                {new Date(e.created_at).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </time>
              <Status e={e} />
            </div>
          )) || <p>No registrations yet.</p>}
          <Link className="all" to="/employee">
            View all employees <ArrowRight />
          </Link>
        </section>
        <section>
          <h2>
            <Building2 />
            Departments
          </h2>
          {d.departments?.map(({ department, n }) => (
            <div className="bar" key={department}>
              <div>
                {department}
                <b>{n}</b>
              </div>
              <meter min="0" max={d.total} value={n} aria-label={department} />
            </div>
          )) || <p>No departments yet.</p>}
          <footer>
            Terminated employees <b>{d.terminated}</b>
          </footer>
        </section>
      </div>
    </>
  );
}
function Directory({ staff, select }) {
  const [q, search] = useState(''),
    [dept, department] = useState(''),
    [status, filter] = useState('');
  const rows = staff.filter(
    e =>
      (!dept || dept === e.department) &&
      (!status || status === e.employeeStatus) &&
      [e.fullName, e.email].some(v =>
        v.toLowerCase().includes(q.trim().toLowerCase()),
      ),
  );
  return (
    <section>
      <div className="filters">
        <input
          type="search"
          aria-label="Search employees"
          placeholder="Search name or email"
          value={q}
          onChange={e => search(e.target.value)}
        />
        <select
          aria-label="Department"
          value={dept}
          onChange={e => department(e.target.value)}
        >
          <option value="">All departments</option>
          {[...new Set(staff.map(e => e.department))].sort().map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Status"
          value={status}
          onChange={e => filter(e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {rows.map(e => (
        <div key={e.id} className="row entry">
          <Person e={e} />
          <div>
            {e.department}
            <sub>{e.email}</sub>
          </div>
          <Status e={e} />
          <div className="actions">
            <Link
              aria-label={'Edit ' + e.fullName}
              to={'/employee/' + e.id + '/edit'}
            >
              <Pencil />
            </Link>
            <button
              className="danger"
              aria-label={'Delete ' + e.fullName}
              onClick={() => select(e)}
            >
              <Trash2 />
            </button>
          </div>
        </div>
      ))}
      {!rows.length && <p>No employees found.</p>}
    </section>
  );
}
