import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import FluidSphere from '../components/FluidSphere';
import Magnetic from '../components/Magnetic';
import heroPhoto from '../assets/hero_photo.png';
import { apiUrl } from '../config/api';

export default function Hero({ onLoaded }: { onLoaded?: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleLine1Ref = useRef<HTMLHeadingElement>(null);
  const titleLine2Ref = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const onLoadedRef = useRef(onLoaded);
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  // Real Data Preloader
  useEffect(() => {
    let isMounted = true;
    const counter = { val: 0 };
    let currentTarget = 15;

    const animateToTarget = (target: number, duration: number = 0.4) => {
      gsap.to(counter, {
        val: target,
        duration: duration,
        ease: 'power2.out',
        onUpdate: () => {
          if (isMounted) setProgress(Math.floor(counter.val));
        },
        onComplete: () => {
          if (target >= 100 && isMounted) {
            triggerExitAnimation();
          }
        }
      });
    };

    const triggerExitAnimation = () => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (isMounted) {
            setIsLoaded(true);
            if (onLoadedRef.current) onLoadedRef.current();
          }
        },
      });

      tl.to('.preloader-count', {
        yPercent: -100,
        opacity: 0,
        duration: 0.6,
        ease: 'power4.inOut',
      })
        .to('.preloader-bg', {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', // Slide up mask
          duration: 0.8,
          ease: 'power4.inOut',
        }, '-=0.3')
        .fromTo(headerRef.current, {
          y: -50,
          opacity: 0,
        }, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        }, '-=0.2')
        .fromTo('.hero-char', {
          yPercent: 110,
          rotate: 4,
        }, {
          yPercent: 0,
          rotate: 0,
          duration: 1.2,
          stagger: 0.015,
          ease: 'power4.out',
        }, '-=0.6')
        .fromTo(subtitleRef.current, {
          y: 30,
          opacity: 0,
        }, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        }, '-=0.8')
        .fromTo(photoRef.current, {
          y: 40,
          opacity: 0,
        }, {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
        }, '-=0.6');
    };

    // 1. Initial preloader tick
    animateToTarget(15, 0.3);

    // 2. Track real data loading tasks across Hero -> Project sections
    const tasks: Promise<any>[] = [];

    // Task A: Hero image asset preloading
    const imageTask = new Promise((resolve) => {
      const img = new Image();
      img.src = heroPhoto;
      img.onload = resolve;
      img.onerror = resolve;
    }).then(() => {
      currentTarget = Math.max(currentTarget, 35);
      animateToTarget(currentTarget, 0.4);
    });
    tasks.push(imageTask);

    // Task B: Projects Section Data
    const projectsTask = fetch(apiUrl('/api/projects'))
      .catch(() => {})
      .then(() => {
        currentTarget = Math.max(currentTarget, 55);
        animateToTarget(currentTarget, 0.4);
      });
    tasks.push(projectsTask);

    // Task C: Live Apps Section Data
    const liveAppsTask = fetch(apiUrl('/api/live-apps'))
      .catch(() => {})
      .then(() => {
        currentTarget = Math.max(currentTarget, 70);
        animateToTarget(currentTarget, 0.4);
      });
    tasks.push(liveAppsTask);

    // Task D: About Section Metrics & Milestones
    const statsTask = Promise.allSettled([
      fetch(apiUrl('/api/stats')).catch(() => {}),
      fetch(apiUrl('/api/milestones')).catch(() => {}),
    ]).then(() => {
      currentTarget = Math.max(currentTarget, 85);
      animateToTarget(currentTarget, 0.4);
    });
    tasks.push(statsTask);

    // Task E: Engineering Stack & Footer Socials
    const techTask = Promise.allSettled([
      fetch(apiUrl('/api/technologies')).catch(() => {}),
      fetch(apiUrl('/api/socials')).catch(() => {}),
    ]).then(() => {
      currentTarget = Math.max(currentTarget, 95);
      animateToTarget(currentTarget, 0.4);
    });
    tasks.push(techTask);

    // 3. When ALL network requests & assets settle, complete to 100%
    Promise.allSettled(tasks).then(() => {
      setTimeout(() => {
        animateToTarget(100, 0.5);
      }, 150);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const splitText = (text: string) => {
    return text.split('').map((char, index) => (
      <span key={index} className="inline-block overflow-hidden py-text-reveal my-text-reveal-neg">
        <span className="hero-char inline-block origin-bottom-left">
          {char === ' ' ? '\u00A0' : char}
        </span>
      </span>
    ));
  };

  return (
    <div id="hero" ref={containerRef} className="relative min-h-screen bg-black text-white flex flex-col justify-between overflow-hidden">
      {/* 1. Cinematic Preloader */}
      {!isLoaded && (
        <div className="preloader-bg fixed inset-0 bg-dark-2 z-dot flex flex-col justify-between p-8 md:p-16" style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}>
          <div className="flex justify-end text-xs font-mono tracking-widest text-secondary">
            <span>PORTFOLIO v2.6.0</span>
          </div>

          <div className="flex-grow flex items-center justify-center">
            <h2
              className="font-black tracking-tighter uppercase font-sans text-center text-white select-none whitespace-nowrap"
              style={{ fontSize: '12vw', lineHeight: '0.75' }}
            >
              DHRUV JAVIYA
            </h2>
          </div>

          <div className="flex justify-between items-end">
            <h1
              className="preloader-count font-black font-sans tracking-tighter leading-none m-0 select-none text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-accent opacity-90 inline-flex items-baseline"
              style={{ fontSize: '16vw' }}
            >
              <span>{progress.toString().padStart(3, '0')}</span>
              <span style={{ fontSize: '0.5em', marginLeft: '0.05em' }}>%</span>
            </h1>
            <span className="text-xs font-mono tracking-widest text-accent animate-pulse">INITIATING EXPERIENCE</span>
          </div>
        </div>
      )}

      {/* 3D WebGL Background */}
      {isLoaded && <FluidSphere />}

      {/* 2. Luxury Header Navigation */}
      <header ref={headerRef} className="opacity-0 z-20 flex justify-between items-center px-6 py-6 md:px-12 md:py-8 border-b border-white-5 bg-dark-2-80 backdrop-blur-md">
        <Magnetic>
          <a
            href="#"
            className="font-mono tracking-[0.15em] font-extrabold hover:text-accent transition-colors duration-300 flex items-center gap-2"
            style={{ textDecoration: 'none', color: '#ffffff', fontSize: '24px' }}
          >
            <span>DHRUV JAVIYA</span>
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          </a>
        </Magnetic>
      </header>

      {/* 3. Hero Visual Body */}
      <main className="flex-grow flex flex-col justify-center px-6 md:px-16 py-12 relative overflow-hidden">
        <div className="grid grid-cols-12 gap-4 relative z-10">
          <div className="col-span-12" style={{ position: 'relative', zIndex: 10 }}>
            <h1 ref={titleLine1Ref} className="text-massive-3 font-black tracking-tighter leading-[0.85] uppercase select-none font-sans m-0">
              {splitText("DESIGN.")}
            </h1>
          </div>
          <div className="col-span-12 flex flex-col md:flex-row md:items-end justify-between gap-6" style={{ position: 'relative', zIndex: 10 }}>
            <h1 ref={titleLine2Ref} className="text-massive-3 font-black tracking-tighter leading-[0.85] uppercase select-none font-sans m-0 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/40 whitespace-nowrap" style={{ whiteSpace: 'nowrap' }}>
              {splitText("BUILD.")}
            </h1>
            <div ref={subtitleRef} className="opacity-0 max-w-[420px] md:ml-auto text-secondary text-xs md:text-sm font-normal tracking-wide leading-relaxed border-l-2 border-accent pl-6 py-2">
              Turning ambitious ideas into fast, scalable, and production-ready digital products<br className="hidden md:block" />
              through modern technologies, clean architecture, thoughtful user experiences, and engineering practices built for long-term growth.
            </div>
          </div>
          <div className="col-span-12" style={{ position: 'relative', zIndex: 10 }}>
            <h1 className="text-massive-3 font-black tracking-tighter leading-[0.85] uppercase select-none font-sans m-0 text-accent" style={{ filter: 'drop-shadow(0 0 15px var(--accent-glow))' }}>
              {splitText("SHIP.")}
            </h1>
          </div>
        </div>

        {/* Hero Background Photo on Right Side */}
        <div
          ref={photoRef}
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            zIndex: 1, // BACKGROUND LAYER
            pointerEvents: 'none',
            maxHeight: '90vh',
            height: '85vh',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end'
          }}
          className="opacity-0 hidden md:block overflow-hidden"
        >
          <img
            src={heroPhoto}
            alt="Dhruv Javiya Background"
            style={{
              height: '100%',
              width: 'auto',
              maxHeight: '90vh',
              objectFit: 'contain',
              objectPosition: 'bottom right',
              opacity: 0.35,
              filter: 'grayscale(100%) drop-shadow(0 0 50px rgba(139, 92, 246, 0.25))'
            }}
          />
        </div>
      </main>

      {/* 4. Footer Widget */}
      <footer className="z-10 px-6 py-6 md:px-12 md:py-8 border-t border-white-5 flex flex-col md:flex-row justify-between items-center gap-4 text-secondary font-mono text-xs">
        <div className="flex gap-4">
          <span>LOC // RAJKOT, GUJARAT, INDIA</span>
        </div>
        <div className="flex items-center gap-2 animate-bounce">
          <span>SCROLL TO EXPLORE</span>
          <span className="text-accent">↓</span>
        </div>
        <div>
          <span>© {new Date().getFullYear()} ALL RIGHTS RESERVED</span>
        </div>
      </footer>
    </div>
  );
}
