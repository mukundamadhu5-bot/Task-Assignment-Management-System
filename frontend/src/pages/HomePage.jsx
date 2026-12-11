import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const HomePage = () => {
  const { isAuthenticated, isManager } = useAuth();

  const dashboardRoute = isManager ? '/manager/dashboard' : '/member/dashboard';

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero__content">
          <span className="hero__pill">FSD-18 · Full Stack MERN Application</span>
          <h1 className="hero__title">
            Streamline Team Workloads with{' '}
            <span className="text-gradient">TaskFlow</span>
          </h1>
          <p className="hero__subtitle">
            A role-based Task Assignment Management System built with MongoDB Atlas,
            Express.js, React, and Node.js. Managers create and assign tasks with strict
            schedule validation; members track deadlines and update progress in real time.
          </p>

          <div className="hero__actions">
            {isAuthenticated ? (
              <Link to={dashboardRoute} className="btn btn-primary btn-lg">
                Go to My Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="section-heading">
            <h2>Designed for Clear Accountability</h2>
            <p>Separate workspaces and permissions tailored for Managers and Team Members.</p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <span className="badge role-manager">MANAGER</span>
              <h3>Task Creation & Delegation</h3>
              <p>
                Create structured tasks with priorities, start dates, and deadlines, then
                assign them directly to registered team members with full visibility.
              </p>
              <ul>
                <li>Monitor all tasks & completion metrics</li>
                <li>Inspect team member workloads</li>
                <li>Reassign or update task schedules</li>
              </ul>
            </div>

            <div className="feature-card">
              <span className="badge role-member">MEMBER</span>
              <h3>Focused Execution & Tracking</h3>
              <p>
                Access a dedicated workspace displaying only your assigned tasks, upcoming
                deadlines, and instant progress status controls.
              </p>
              <ul>
                <li>View assigned task descriptions & timelines</li>
                <li>Track upcoming and urgent deadlines</li>
                <li>Update status: Pending → In Progress → Completed</li>
              </ul>
            </div>

            <div className="feature-card">
              <span className="badge badge-progress">SECURITY & VALIDATION</span>
              <h3>Enforced Business Rules</h3>
              <p>
                Secured end-to-end with bcrypt password hashing, JWT authentication,
                role-based API guards, and strict backend date validation.
              </p>
              <ul>
                <li>Deadlines earlier than start dates are rejected</li>
                <li>Protected MongoDB Atlas persistence</li>
                <li>Strict role-based route authorization</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
