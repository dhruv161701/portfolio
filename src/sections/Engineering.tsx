import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Magnetic from '../components/Magnetic';
import { apiUrl } from '../config/api';

interface Tech {
  id?: string;
  name: string;
  category: string;
}

const defaultTechs: Tech[] = [
  { name: 'React', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'MongoDB', category: 'Database' },
  { name: 'Socket.io', category: 'Realtime' },
  { name: 'TypeScript', category: 'Language' },
  { name: 'Docker', category: 'Devops' },
  { name: 'Git', category: 'VCS' },
  { name: 'Firebase', category: 'Backend' },
  { name: 'Render', category: 'Devops' },
  { name: 'Cloudinary', category: 'Assets' },
  { name: 'Supabase', category: 'Database' },
];

export default function Engineering() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [techs, setTechs] = useState<Tech[]>(defaultTechs);

  useEffect(() => {
    fetch(apiUrl('/api/technologies'))
      .then(res => res.ok ? res.json() : defaultTechs)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setTechs(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Reveal Headings on Scroll
      gsap.fromTo('.tech-title-line', {
        yPercent: 105,
      }, {
        yPercent: 0,
        duration: 1.1,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      });

      gsap.fromTo('.tech-reveal', {
        opacity: 0,
        y: 20
      }, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      });

      // 2. Spring-Stagger Badge Entry on Scroll
      gsap.fromTo('.tech-badge-container', {
        opacity: 0,
        scale: 0.85
      }, {
        opacity: 1,
        scale: 1,
        duration: 0.7,
        stagger: 0.04,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        }
      });

      // 3. Infinite organic float animation
      const badges = document.querySelectorAll('.tech-badge-container');
      badges.forEach((badge) => {
        const randomX = gsap.utils.random(-12, 12);
        const randomY = gsap.utils.random(-12, 12);
        const randomDuration = gsap.utils.random(4, 6);
        const randomDelay = gsap.utils.random(0, 2);

        gsap.to(badge, {
          x: `+=${randomX}`,
          y: `+=${randomY}`,
          duration: randomDuration,
          delay: randomDelay,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const badge = e.currentTarget;
    const rect = badge.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = -(y - centerY) / 2.5;
    const tiltY = (x - centerX) / 2.5;

    gsap.to(badge, {
      rotateX: tiltX,
      rotateY: tiltY,
      transformPerspective: 600,
      ease: 'power2.out',
      duration: 0.35,
    });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const badge = e.currentTarget;
    gsap.to(badge, {
      rotateX: 0,
      rotateY: 0,
      ease: 'power3.out',
      duration: 0.6,
    });
  };

  return (
    <section
      id="engineering"
      ref={containerRef}
      className="relative bg-black border-b border-white-5 py-24 md:py-36 px-6 md:px-16 text-white"
    >
      <div className="max-w-5xl mx-auto flex flex-col items-center">
        {/* Section Heading */}
        <div className="flex flex-col items-center gap-3 text-center mb-16">
          <span 
            className="font-mono text-xs text-accent tracking-widest uppercase font-bold tech-reveal" 
            style={{ textShadow: '0 0 10px rgba(139, 92, 246, 0.4)' }}
          >
            04 // ENGINEERING STACK
          </span>
          <h2 className="text-massive-6 md:text-massive-7 font-black tracking-tighter uppercase leading-none m-0 font-sans text-white overflow-hidden py-1">
            <span className="tech-title-line block">TECHNOLOGIES</span>
          </h2>
          <p 
            className="max-w-md text-sm mt-4 leading-relaxed font-mono tech-reveal"
            style={{ color: 'rgba(255, 255, 255, 0.75)' }}
          >
            A battle-tested stack deployed to build secure, robust fullstack architectures.
          </p>
        </div>

        {/* Floating Badges Container */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 max-w-3xl">
          {techs.map((tech, idx) => (
            <div key={idx} className="tech-badge-container opacity-0">
              <Magnetic strength={0.45} range={50}>
                <div
                  className="px-6 py-4 bg-dark-1 border border-white-10 rounded-2xl flex flex-col items-center gap-1.5 cursor-none transition-shadow duration-300 font-mono tech-badge"
                  data-cursor="pointer"
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <span className="text-white font-bold text-sm md:text-base select-none">
                    {tech.name}
                  </span>
                  <span 
                    className="text-tiny uppercase tracking-wider select-none"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    {tech.category}
                  </span>
                </div>
              </Magnetic>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
