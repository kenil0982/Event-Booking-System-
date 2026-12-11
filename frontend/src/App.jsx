import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import EventDetailsPage from './pages/EventDetailsPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MyBookingsPage from './pages/MyBookingsPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import SearchResultsPage from './pages/SearchResultsPage';
import AdminCreateEventPage from './pages/admin/AdminCreateEventPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminEditEventPage from './pages/admin/AdminEditEventPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import AdminLayout from './pages/admin/AdminLayout';

const protect = (element) => <ProtectedRoute>{element}</ProtectedRoute>;

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="container main-content">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={protect(<HomePage />)} />
          <Route path="/search" element={protect(<SearchResultsPage />)} />
          <Route path="/events/:id" element={protect(<EventDetailsPage />)} />
          <Route path="/bookings" element={protect(<MyBookingsPage />)} />
          <Route path="/bookings/:id/confirmation" element={protect(<BookingConfirmationPage />)} />
          <Route path="/profile" element={protect(<ProfilePage />)} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="events/new" element={<AdminCreateEventPage />} />
            <Route path="events/:id/edit" element={<AdminEditEventPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
