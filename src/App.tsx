import { useEffect, useState, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Components & Sections
import CustomCursor from './components/CustomCursor';
import BackgroundGrid from './components/BackgroundGrid';
import Hero from './sections/Hero';
import About from './sections/About';
import Projects from './sections/Projects';
import LiveApps from './sections/LiveApps';
import Engineering from './sections/Engineering';
import Footer from './sections/Footer';
import AdminPanel from './admin/AdminPanel';
import PortfolioMobile from './mobile/PortfolioMobile';

gsap.registerPlugin(ScrollTrigger);

// Custom hook to detect mobile & tablet viewports (< 1024px)
function useIsMobile(breakpoint = 1024) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < breakpoint);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);

  return isMobile;
}

function PortfolioDesktop() {
  const [isLoaded, setIsLoaded] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // 0. Force scroll to top on reload
    window.scrollTo(0, 0);
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    // 1. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1.05,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    // Lock scroll initially
    lenis.stop();
    document.body.style.overflow = 'hidden';

    // 2. Synchronize Lenis scroll position with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Coordinate the ticker loop
    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    // 3. Section overlapping transitions (Desktop parallax entry/exit)
    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 768;

      if (!isMobile) {
        const transitions = [
          { id: '#hero', next: '#about' },
          { id: '#about', next: '#projects' },
          { id: '#projects', next: '#live-apps' },
        ];

        transitions.forEach((trans) => {
          const curr = document.querySelector(trans.id);
          const next = document.querySelector(trans.next);
          if (!curr || !next) return;

          gsap.timeline({
            scrollTrigger: {
              trigger: next,
              start: 'top bottom', // when next section starts entering
              end: 'top top',       // when next section occupies full viewport
              scrub: true,
            }
          })
            .fromTo(curr,
              { scale: 1, opacity: 1, yPercent: 0 },
              { scale: 0.93, opacity: 0.35, yPercent: -12, ease: 'none' }
            );
        });
      }
    });

    // 4. Clean up on unmount
    return () => {
      gsap.ticker.remove(tickerUpdate);
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (isLoaded && lenisRef.current) {
      lenisRef.current.start();
      document.body.style.overflow = '';
      window.scrollTo(0, 0);
    }
  }, [isLoaded]);

  return (
    <div className="bg-black text-white min-h-screen overflow-x-hidden antialiased relative">
      {/* Background blueprint grid guides */}
      <BackgroundGrid />

      {/* Premium Cursor Interaction */}
      <CustomCursor />

      {/* Main Flow Content */}
      <Hero onLoaded={() => setIsLoaded(true)} />
      <About />
      <Projects />
      <LiveApps />
      <Engineering />
      <Footer />
    </div>
  );
}

export default function App() {
  const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');
  const isMobileDevice = useIsMobile(1024);

  if (isAdmin) {
    return <AdminPanel />;
  }

  if (isMobileDevice) {
    return <PortfolioMobile />;
  }

  return <PortfolioDesktop />;
}
