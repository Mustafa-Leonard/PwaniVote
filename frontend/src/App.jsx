import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Ballot from './pages/Ballot';
import Receipt from './pages/Receipt';
import Results from './pages/Results';
import Admin from './pages/Admin';

// Voter Side
import Elections from './pages/Elections';
import ElectionDetails from './pages/ElectionDetails';
import Candidates from './pages/Candidates';
import VoteConfirm from './pages/VoteConfirm';
import Profile from './pages/Profile';
import Logout from './pages/Logout';

// Admin / Office Side
import CreateElection from './pages/CreateElection';
import EditElection from './pages/EditElection';
import ManageVoters from './pages/ManageVoters';
import ManageCandidates from './pages/ManageCandidates';
import AuditLog from './pages/AuditLog';
import Settings from './pages/Settings';

// Shared / Utility
import NotFound from './pages/NotFound';
import AccessDenied from './pages/AccessDenied';
import Contact from './pages/Contact';
import About from './pages/About';

// Additional Pages
import LiveResults from './pages/LiveResults';
import Notifications from './pages/Notifications';
import Help from './pages/Help';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import AccountActivation from './pages/AccountActivation';
import VoteSuccess from './pages/VoteSuccess';
import AdminPositions from './pages/AdminPositions';
import AdminMessages from './pages/AdminMessages';
import AdminConversation from './pages/AdminConversation';
import VoterSupport from './pages/VoterSupport';


import api from './utils/api';
import { UserProvider } from './contexts/UserContext';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';

const theme = createTheme({
  palette: {
    primary: { main: '#1a237e' },
    secondary: { main: '#3949ab' },
    background: { default: '#f8f9fa' }
  },
  typography: {
    fontFamily: '"Outfit", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontWeight: 800 },
    h4: { fontWeight: 800 }
  },
  shape: { borderRadius: 12 }
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('accounts/profile/');
      setUser(res.data);
    } catch (err) {
      console.error("Authentication check failed:", err);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      Loading PwaniVote...
    </div>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
        <UserProvider user={user}>
        <Router>
          <ErrorBoundary>
          <div className={`app-container ${user ? 'has-navbar' : ''}`}>
            {user && <Navbar user={user} onLogout={handleLogout} />}
            <Box sx={{ pt: user ? 10 : 0 }}>
              <Routes>
              {/* Public & Auth */}
              <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" />} />
              <Route path="/logout" element={<Logout onLogout={handleLogout} />} />

              {/* Voter Routes */}
              <Route path="/" element={user ? (user.is_staff ? <Navigate to="/admin" /> : <Dashboard user={user} />) : <Navigate to="/login" />} />
              <Route path="/elections" element={user ? <Elections /> : <Navigate to="/login" />} />
              <Route path="/election/:id" element={user ? <ElectionDetails /> : <Navigate to="/login" />} />
              <Route path="/candidates/:electionId" element={user ? <Candidates /> : <Navigate to="/login" />} />
              <Route path="/vote-confirm/:electionId/:candidateId" element={user ? <VoteConfirm /> : <Navigate to="/login" />} />
              <Route path="/profile" element={user ? <Profile setUser={setUser} /> : <Navigate to="/login" />} />
              <Route path="/activate" element={user ? <AccountActivation /> : <Navigate to="/login" />} />
              <Route path="/notifications" element={user ? <Notifications /> : <Navigate to="/login" />} />
              <Route path="/support" element={user ? <VoterSupport /> : <Navigate to="/login" />} />

              {/* Results & Receipt */}
              <Route path="/results/:electionId" element={user?.is_staff ? <LiveResults /> : <Navigate to="/access-denied" />} />
              <Route path="/receipt/:electionId" element={user ? <Receipt /> : <Navigate to="/login" />} />
              <Route path="/vote-success" element={user ? <VoteSuccess /> : <Navigate to="/login" />} />

              {/* Admin Routes */}
              <Route path="/admin" element={user?.is_staff ? <Admin /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/create-election" element={user?.is_staff ? <CreateElection /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/edit-election/:id" element={user?.is_staff ? <EditElection /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/voters" element={user?.is_staff ? <ManageVoters /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/candidates" element={user?.is_staff ? <ManageCandidates /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/positions" element={user?.is_staff ? <AdminPositions /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/audit-log" element={user?.is_staff ? <AuditLog /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/settings" element={user?.is_staff ? <Settings /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/messages" element={user?.is_staff ? <AdminMessages /> : <Navigate to="/access-denied" />} />
              <Route path="/admin/messages/:id" element={user?.is_staff ? <AdminConversation /> : <Navigate to="/access-denied" />} />

              {/* Utility Pages */}
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/help" element={<Help />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />

              <Route path="/access-denied" element={<AccessDenied />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Box>
        </div>
          </ErrorBoundary>
        </Router>
      </UserProvider>
      </ThemeProvider>
  );
}

export default App;
