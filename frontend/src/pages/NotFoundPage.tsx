import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import { SEO } from '../components/seo/SEO';

export default function NotFoundPage() {
  return (
    <>
      <SEO title="Page Not Found" description="The requested SoftechInc.ai page could not be found." noIndex />
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="relative text-center px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="text-8xl md:text-9xl font-bold text-accent mb-4">404</div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Page Not Found</h1>
            <p className="text-dark-200 text-lg max-w-md mx-auto mb-8">
              The page you're looking for doesn't exist or has been moved.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/" className="btn-primary">
                <Home className="w-4 h-4" /> Go Home
              </Link>
              <button onClick={() => window.history.back()} className="public-secondary-btn gap-2">
                <ArrowLeft className="w-4 h-4" /> Go Back
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
