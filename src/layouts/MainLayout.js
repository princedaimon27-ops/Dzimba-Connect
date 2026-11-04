import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function MainLayout() {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Navbar />
      {/* pb-20 leaves room for the mobile bottom nav */}
      <main className="flex-1 pb-20 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;