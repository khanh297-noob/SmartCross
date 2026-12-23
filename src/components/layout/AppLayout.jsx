import ToastContainer from '../common/ToastContainer';
import BottomNav from './BottomNav';
import Footer from './Footer';
import Header from './Header';

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 mb-mobile-nav md:mb-0 md:pb-8">
        {children}
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
      <BottomNav />
      <ToastContainer />
    </div>
  );
}
