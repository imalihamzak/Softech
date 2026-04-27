import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import PublicRouteWarmup from './PublicRouteWarmup';
import ScrollToTop from './ScrollToTop';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at top center, var(--ambient-3) 0%, transparent 56%)' }} />
        <div className="absolute -top-40 -left-32 hidden md:block h-[32rem] w-[32rem] rounded-full blur-[150px]" style={{ background: 'var(--ambient-1)' }} />
        <div className="absolute top-[10%] right-[-7rem] hidden lg:block h-[28rem] w-[28rem] rounded-full blur-[150px]" style={{ background: 'var(--ambient-2)' }} />
        <div className="absolute bottom-[-8rem] left-[18%] hidden xl:block h-[26rem] w-[26rem] rounded-full blur-[150px]" style={{ background: 'var(--ambient-1)' }} />
        <div className="absolute left-1/2 top-0 hidden lg:block h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/[0.04] to-transparent opacity-50" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicRouteWarmup />
        <ScrollToTop />
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
