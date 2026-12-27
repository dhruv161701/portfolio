import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { apiUrl } from '../config/api';

gsap.registerPlugin(ScrollTrigger);

const defaultStats = [
  { key: 'years_code', value: 5, suffix: '+', label: 'YEARS WRITING CODE' },
  { key: 'projects_shipped', value: 24, suffix: '+', label: 'SHIPPED PROJECTS' },
  { key: 'uptime', value: 99, suffix: '%', label: 'SYSTEM UP-TIME' },
  { key: 'active_users', value: 150, suffix: 'k+', label: 'ACTIVE USER BASE' }
];

const defaultMilestones = [
  { year: '2024 — PRESENT', title: 'Senior Systems Architect', role: 'Scale & Performance', description: 'Leading engineering on collaborative platforms, designing real-time synchronization pipelines using Socket.io and Redis, and architecting microservices that handle high throughput.' },
  { year: '2022 — 2024', title: 'Full Stack Engineer', role: 'Product Development', description: 'Developed production-grade React interfaces and robust Node/Express servers. Implemented complex authentication, containerized deployments with Docker, and optimized asset pipelines.' },
  { year: '2020 — 2022', title: 'Software Developer', role: 'Creative Interfaces', description: 'Focused on UI excellence, responsive layouts, and interactive experiences. Mastered CSS frameworks, layout engineering, and introductory WebGL layers.' }
];

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const [stats, setStats] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [experiences, setExperiences] = useState<any[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(apiUrl('/api/stats')).then(res => res.ok ? res.json() : defaultStats),
      fetch(apiUrl('/api/milestones?type=milestone')).then(res => res.ok ? res.json() : defaultMilestones),
      fetch(apiUrl('/api/milestones?type=experience')).then(res => res.ok ? res.json() : []),
    ])
      .then(([statsData, milestonesData, experiencesData]) => {
        setStats(statsData && statsData.length > 0 ? statsData : defaultStats);
        setMilestones(milestonesData && milestonesData.length > 0 ? milestonesData : defaultMilestones);
        setExperiences(Array.isArray(experiencesData) ? experiencesData : []);
        setDataLoaded(true);
      })
      .catch(() => {
        setStats(defaultStats);
        setMilestones(defaultMilestones);
        setExperiences([]);
        setDataLoaded(true);
      });
  }, []);

  useEffect(() => {
    if (!dataLoaded) return;

    // 1. Pinned Left Column inside about container (only on desktop)
    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 768;

      if (!isMobile) {
        ScrollTrigger.create({
          trigger: triggerRef.current,
          start: 'top top+=80',
          end: 'bottom bottom',
          pin: leftColRef.current,
          pinSpacing: false,
          scrub: true,
        });
      }

      // 2. Animated Counters
      const counters = document.querySelectorAll('.counter-num');
      counters.forEach((counter) => {
        const targetVal = parseInt(counter.getAttribute('data-target') || '0');
        const countObj = { val: 0 };

        gsap.to(countObj, {
          val: targetVal,
          scrollTrigger: {
            trigger: counter,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          duration: 2,
          ease: 'power3.out',
          onUpdate: () => {
            counter.textContent = Math.floor(countObj.val).toString();
          },
        });
      });

      // 3. Milestone Scroll-linked Highlights and Reveals
      const items = document.querySelectorAll('.timeline-item');
      items.forEach((item) => {
        // Initial slide-in
        gsap.fromTo(
          item,
          { opacity: 0.15, y: 40 },
          {
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );

        // Scroll active highlight
        gsap.to(item, {
          opacity: 1,
          scrollTrigger: {
            trigger: item,
            start: 'top 92%',
            end: 'bottom 60%',
            toggleActions: 'play reverse play reverse',
            scrub: true,
          }
        });

        // Bullet glow
        const bullet = item.querySelector('.timeline-bullet');
        const isExp = item.classList.contains('experience-item');
        const activeColor = isExp ? '#34d399' : 'var(--accent)';
        const activeGlow = isExp ? 'rgba(52, 211, 153, 0.45)' : 'var(--accent-glow)';

        if (bullet) {
          gsap.fromTo(
            bullet,
            { borderColor: 'rgba(255, 255, 255, 0.2)', backgroundColor: '#0c0c0f' },
            {
              borderColor: activeColor,
              backgroundColor: activeColor,
              scale: 1.3,
              boxShadow: `0 0 12px ${activeGlow}`,
              scrollTrigger: {
                trigger: item,
                start: 'top 92%',
                end: 'bottom 60%',
                toggleActions: 'play reverse play reverse',
                scrub: true,
              }
            }
          );
        }
      });
      // Refresh ScrollTrigger parameters for subsequent document elements
      ScrollTrigger.refresh();
    }, containerRef);

    return () => ctx.revert();
  }, [dataLoaded]);

  return (
    <section
      id="about"
      ref={containerRef}
      className="relative bg-dark-2 border-b border-white-5 py-24 md:py-36 px-6 md:px-16 text-white"
    >
      <div ref={triggerRef} className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
        {/* Left Sticky Column */}
        <div className="md:col-span-5 relative h-full">
          <div ref={leftColRef} className="flex flex-col justify-start gap-8 h-fit md:sticky md:top-28">
            <div className="flex flex-col gap-4">
              <span className="font-mono text-xs text-accent tracking-widest uppercase">01 // MY STORY</span>
              <h2
                className="font-black uppercase m-0 font-sans text-white"
                style={{ fontSize: 'clamp(2rem, 5vw, 5rem)', lineHeight: '0.85', wordSpacing: '0.05em' }}
              >
                ARCHITECTING
                <br />
                HIGH VELOCITY
                <br />
                SYSTEMS.
              </h2>
            </div>

            <p className="text-sm md:text-base text-secondary leading-relaxed max-w-sm">
              I build products with rigid structural integrity and organic, engaging user interactions.
              My approach merges editorial Swiss typography grids with bleeding-edge animation tools to make interfaces feel premium, tactile, and responsive.
            </p>

            {/* Animated Metrics */}
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white-10">
              {stats.map((s, idx) => (
                <div key={s.id || idx}>
                  <div className="text-4xl md:text-5xl font-bold tracking-tight font-sans text-white">
                    <span className="counter-num" data-target={s.value}>0</span>{s.suffix}
                  </div>
                  <div className="font-mono text-caption tracking-widest text-secondary uppercase mt-1">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Scrollable Column (Journey Timeline) */}
        <div className="md:col-span-7 flex flex-col gap-12 md:gap-16">
          <div className="timeline-item flex flex-col gap-4">
            <span className="font-mono text-xs text-secondary tracking-widest">ABOUT</span>
            <p className="text-sm md:text-base text-secondary leading-relaxed max-w-xl">
              Based in Rajkot, Gujarat, India, I collaborate globally to engineer digital products that scale. I'm passionate about building production-grade software rather than simple websites.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8">
            {/* Education Timeline */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-widest uppercase text-accent font-bold">EDUCATION &amp; TIMELINE</span>
                <div className="flex-1 h-px bg-white-10" />
              </div>
              <div className="flex flex-col relative border-l border-white-10 pl-6" style={{ gap: '3.5rem' }}>
                {milestones.map((item, idx) => (
                  <div key={item.id || idx} className="timeline-item group relative flex flex-col gap-2 pb-2 last:pb-0">
                    {/* Glowing bullet centered on left border */}
                    <div
                      className="absolute timeline-bullet left-0 -translate-x-1/2 top-2.5 w-2.5 h-2.5 rounded-full bg-dark-2 border border-white-20 transition-all duration-300 z-10"
                    />

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wider uppercase">
                      <span className="text-accent font-bold">{item.year}</span>
                      <span className="text-white-20">//</span>
                      <span className="text-secondary">{item.role}</span>
                    </div>

                    <h3 className="text-lg font-black text-white tracking-tighter uppercase m-0 font-sans mt-0.5">
                      {item.title}
                    </h3>

                    <p className="text-xs text-secondary leading-relaxed mt-1.5">
                      {item.description}
                    </p>
                  </div>
                ))}
                {milestones.length === 0 && (
                  <div className="text-xs text-secondary font-mono border border-dashed border-white-10 rounded-xl p-4 text-center">
                    No education entries found.
                  </div>
                )}
              </div>
            </div>

            {/* Work Experience Section */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-widest uppercase font-bold" style={{ color: '#34d399' }}>WORK EXPERIENCE</span>
                <div className="flex-1 h-px bg-white-10" />
              </div>
              <div className="flex flex-col relative border-l pl-6" style={{ borderColor: 'rgba(52,211,153,0.25)', gap: '3.5rem' }}>
                {experiences.map((item, idx) => (
                  <div key={item.id || idx} className="timeline-item experience-item group relative flex flex-col gap-2 pb-2 last:pb-0">
                    {/* Green bullet */}
                    <div
                      className="absolute timeline-bullet left-0 -translate-x-1/2 top-2.5 w-2.5 h-2.5 rounded-full z-10 transition-all duration-300 bg-dark-2 border border-white-20"
                    />

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wider uppercase">
                      <span className="font-bold" style={{ color: '#34d399' }}>{item.year}</span>
                      <span className="text-white-20">//</span>
                      <span className="text-secondary">{item.role}</span>
                    </div>

                    <h3 className="text-lg font-black text-white tracking-tighter uppercase m-0 font-sans mt-0.5">
                      {item.title}
                    </h3>

                    <p className="text-xs text-secondary leading-relaxed mt-1.5">
                      {item.description}
                    </p>
                  </div>
                ))}
                {experiences.length === 0 && (
                  <div className="text-xs text-secondary font-mono border border-dashed border-white-10 rounded-xl p-4 text-center">
                    No work experience entries found.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
