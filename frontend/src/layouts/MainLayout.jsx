import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import GlobalLocationBar from '../components/GlobalLocationBar';
import Footer from '../components/Footer';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF5]">
      <Navbar />
      <GlobalLocationBar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
