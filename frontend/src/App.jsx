import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Patient & Public Pages (Hoda + Andrew + Mostafa)
import PatientHome from './pages/PatientHome';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import SpecialtiesDoctors from './pages/SpecialtiesDoctors';
import DoctorDetails from './pages/DoctorDetails';
import BookingPage from './pages/BookingPage';
import BookingConfirmation from './pages/BookingConfirmation';

// Doctor Portal (Mostafa)
import DoctorDashboard from './pages/DoctorDashboard';
import StaffPortal from './pages/StaffPortal';

// Admin Portal (Roqia)
import AdminLogin from './pages/AdminLogin';
import DashboardOverview from './pages/DashboardOverview';
import ManageSchedules from './pages/ManageSchedules';
import ManageAppointments from './pages/ManageAppointments';
import DoctorsManagement from './pages/DoctorsManagement';
import SpecialtiesManagement from './pages/SpecialtiesManagement';
import SiteSettings from './pages/SiteSettings';
import AdminMessages from './pages/AdminMessages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Patient Experience */}
        <Route path="/" element={<PatientHome />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/specialties" element={<SpecialtiesDoctors />} />
        <Route path="/doctor/:doctorId" element={<DoctorDetails />} />
        <Route path="/doctors/:doctorId" element={<DoctorDetails />} />
        <Route path="/booking/:doctorId" element={<BookingPage />} />
        <Route path="/booking/confirmation/:bookingId" element={<BookingConfirmation />} />
        <Route path="/booking-confirmation" element={<BookingConfirmation />} />

        {/* Staff Portal: choose Admin or Doctor sign-in */}
        <Route path="/staff-portal" element={<StaffPortal />} />

        {/* Doctor Portal */}
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />

        {/* Admin Portal */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <DashboardOverview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/schedules"
          element={
            <ProtectedRoute>
              <ManageSchedules />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/appointments"
          element={
            <ProtectedRoute>
              <ManageAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/doctors"
          element={
            <ProtectedRoute>
              <DoctorsManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/specialties"
          element={
            <ProtectedRoute>
              <SpecialtiesManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute>
              <SiteSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/messages"
          element={
            <ProtectedRoute>
              <AdminMessages />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
