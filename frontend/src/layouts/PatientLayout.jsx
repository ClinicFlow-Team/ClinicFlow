import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function PatientLayout({ children }) {
  return (
    <div className="cf-shell">
      <Navbar />
      <main className="cf-main">{children}</main>
      <Footer />
    </div>
  );
}
