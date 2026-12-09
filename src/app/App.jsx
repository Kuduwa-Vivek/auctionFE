import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import AdminLayout from '../pages/admin/AdminLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import TeamsPage from '../pages/admin/TeamsPage';
import PlayersPage from '../pages/admin/PlayersPage';
import AuctionConfigPage from '../pages/admin/AuctionConfigPage';
import LiveAuctionPage from '../pages/admin/LiveAuctionPage';
import ReportsPage from '../pages/admin/ReportsPage';
import CaptainPage from '../pages/captain/CaptainPage';
import DisplayPage from '../pages/display/DisplayPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/display" element={<DisplayPage />} />
          <Route path="/display/:auctionId" element={<DisplayPage />} />
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="teams" element={<TeamsPage />} />
              <Route path="players" element={<PlayersPage />} />
              <Route path="auction" element={<AuctionConfigPage />} />
              <Route path="live" element={<LiveAuctionPage />} />
              <Route path="reports" element={<ReportsPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute roles={['CAPTAIN']} />}>
            <Route path="/captain" element={<CaptainPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
