import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './context/ConfirmContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import HackathonDetails from './pages/hackathon/HackathonDetails';
import Leaderboard from './pages/Leaderboard';

import AdminDashboard from './pages/dashboard/admin/AdminDashboard';
import UserManagement from './pages/dashboard/admin/UserManagement';
import OrganizerDashboard from './pages/dashboard/organizer/OrganizerDashboard';
import JudgeAssignment from './pages/dashboard/organizer/JudgeAssignment';
import ParticipantDashboard from './pages/dashboard/participant/ParticipantDashboard';
import JudgeDashboard from './pages/dashboard/judge/JudgeDashboard';
import JudgeLeaderboardView from './pages/dashboard/judge/JudgeLeaderboardView';

import TeamPage from './pages/team/TeamPage';
import SubmissionPage from './pages/submission/SubmissionPage';
import AssignedProjects from './pages/dashboard/judge/AssignedProjects';
import ReviewForm from './pages/dashboard/judge/ReviewForm';
import MyHackathons from './pages/dashboard/organizer/MyHackathons';
import HackathonForm from './pages/hackathon/HackathonForm';
import ManageHackathon from './pages/dashboard/organizer/ManageHackathon';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <ConfirmProvider>
            <AuthProvider>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/hackathons/:id" element={<HackathonDetails />} />
                  <Route path="/leaderboard/:hackathonId" element={<Leaderboard />} />
                </Route>

                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/profile" element={<Profile />} />

                    <Route element={<RoleRoute allowedRoles={['admin']} />}>
                      <Route path="/admin/dashboard" element={<AdminDashboard />} />
                      <Route path="/admin/users" element={<UserManagement />} />
                    </Route>
                    <Route element={<RoleRoute allowedRoles={['organizer']} />}>
                      <Route path="/organizer/dashboard" element={<OrganizerDashboard />} />
                      <Route path="/organizer/hackathons" element={<MyHackathons />} />
                      <Route path="/organizer/hackathons/create" element={<HackathonForm />} />
                      <Route path="/organizer/hackathons/:id/edit" element={<HackathonForm />} />
                      <Route path="/organizer/hackathons/:id/manage" element={<ManageHackathon />} />
                      <Route path="/organizer/judges" element={<JudgeAssignment />} />
                    </Route>
                    <Route element={<RoleRoute allowedRoles={['participant']} />}>
                      <Route path="/participant/dashboard" element={<ParticipantDashboard />} />
                      <Route path="/participant/team" element={<TeamPage />} />
                      <Route path="/participant/submission" element={<SubmissionPage />} />
                    </Route>
                    <Route element={<RoleRoute allowedRoles={['judge']} />}>
                      <Route path="/judge/dashboard" element={<JudgeDashboard />} />
                      <Route path="/judge/assigned" element={<AssignedProjects />} />
                      <Route path="/judge/review/:submissionId" element={<ReviewForm />} />
                      <Route path="/judge/leaderboard" element={<JudgeLeaderboardView />} />
                    </Route>
                  </Route>
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </ConfirmProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
