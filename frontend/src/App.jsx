import { Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { GuestOnlyRoute, ProtectedRoute } from './components/ProtectedRoute';
import { AllTasksPage } from './pages/AllTasksPage';
import { CreateTaskPage } from './pages/CreateTaskPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { MemberDashboardPage } from './pages/MemberDashboardPage';
import { MyTasksPage } from './pages/MyTasksPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { TaskAssignmentPage } from './pages/TaskAssignmentPage';

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* Guest-only Auth Routes */}
          <Route element={<GuestOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Manager Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
            <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
            <Route path="/manager/create-task" element={<CreateTaskPage />} />
            <Route path="/manager/tasks" element={<AllTasksPage />} />
            <Route path="/manager/assignments" element={<TaskAssignmentPage />} />
          </Route>

          {/* Member Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['MEMBER']} />}>
            <Route path="/member/dashboard" element={<MemberDashboardPage />} />
            <Route path="/member/tasks" element={<MyTasksPage />} />
          </Route>

          {/* Shared Authenticated Routes */}
          <Route element={<ProtectedRoute allowedRoles={['MANAGER', 'MEMBER']} />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <div className="container">
          TaskFlow — Task Assignment Management System (FSD-18) · MERN Stack
        </div>
      </footer>
    </div>
  );
}
