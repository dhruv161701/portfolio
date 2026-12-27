import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, Cpu, Download, Smartphone } from 'lucide-react';
import Magnetic from '../components/Magnetic';
import { apiUrl } from '../config/api';

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const defaultProjects = [
  {
    id: '1',
    name: 'PROJEX',
    slug: 'projex',
    category: 'REAL-TIME COLLABORATION',
    short_description: 'A real-time co-authoring space connecting developers instantly. Team members can co-build repository files, chat via instant channels, and draft architectures within a canvas.',
    long_description: 'A real-time co-authoring space connecting developers instantly. Team members can co-build repository files, chat via instant channels, and draft architectures within a unified canvas. Features operational transformation algorithms, load balanced socket channels, and redis pub/sub adapters.',
    project_url: '/projects/projex',
    github_url: 'https://github.com',
    demo_url: 'https://github.com',
    thumbnail_url: '/images/projex.png',
    tech_stack: ['REACT', 'SOCKET.IO', 'REDIS', 'EXPRESS', 'MONGODB'],
    featured: true,
    status: 'Published'
  },
  {
    id: '2',
    name: 'PROJAM',
    slug: 'projam',
    category: 'WORKSPACE COLLABORATION',
    short_description: 'An integrated hub managing engineering pipelines, visual sprints, and team velocity. Aggregates GitHub issues, deployment metrics, and team scheduling in one single elegant pane.',
    long_description: 'An integrated hub managing engineering pipelines, visual sprints, and team velocity. Aggregates GitHub issues, deployment metrics, and team scheduling in one single elegant pane. Provides automated kanban boards, live progress bars, and Postgres datastores.',
    project_url: '/projects/projam',
    github_url: 'https://github.com',
    demo_url: 'https://github.com',
    thumbnail_url: '/images/projam.png',
    tech_stack: ['REACT', 'TYPESCRIPT', 'SUPABASE', 'PRISMA', 'POSTGRES'],
    featured: false,
    status: 'Published'
  },
  {
    id: '3',
    name: 'CUSTOM DEPLOY',
    slug: 'custom-deploy',
    category: 'INFRASTRUCTURE & DEPLOYMENT',
    short_description: 'An isolated, high-performance hosting pipeline built to automate workspace deployment. Instantly package, build, and deploy project assets under custom server domains.',
    long_description: 'An isolated, high-performance hosting pipeline built to automate workspace deployment. Instantly package, build, and deploy project assets under custom server domains. Built with Docker, Nginx load balancing, and Linux servers.',
    project_url: '/projects/custom-deploy',
    github_url: '',
    demo_url: '',
    thumbnail_url: '/images/deploy.png',
    tech_stack: ['NODE', 'DOCKER', 'NGINX', 'LINUX'],
    featured: false,
    status: 'Published'
  }
];

gsap.registerPlugin(ScrollTrigger);

export default function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [projects, setProjects] = useState<any[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    fetch(apiUrl('/api/projects'))
      .then(res => res.ok ? res.json() : defaultProjects)
      .then(data => {
        // If data is a valid array, use it (even if empty). Only fall back if null/undefined
        const filtered = data && Array.isArray(data)
          ? data.filter((p: any) => p.status === 'Published' || p.status === 'Draft') 
          : defaultProjects;
        setProjects(filtered);
        setDataLoaded(true);
      })
      .catch(() => {
        setProjects(defaultProjects);
        setDataLoaded(true);
      });
  }, []);

  useEffect(() => {
    if (!dataLoaded) return;

    if (projects.length === 0) {
      ScrollTrigger.refresh();
      return;
    }

    const section = sectionRef.current;
    const scrollContainer = scrollRef.current;
    if (!section || !scrollContainer) return;

    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 768;

      if (!isMobile) {
        // Calculate scroll width
        const totalWidth = scrollContainer.scrollWidth;
        const viewportWidth = window.innerWidth;
        const amountToScroll = totalWidth - viewportWidth;

        gsap.to(scrollContainer, {
          x: -amountToScroll,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 1,
            start: 'top top',
            end: () => `+=${amountToScroll}`,
            invalidateOnRefresh: true,
          },
        });
      } else {
        // Mobile vertical scroll reveal
        const cards = document.querySelectorAll('.project-card');
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 50 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none',
              },
            }
          );
        });
      }
      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, [dataLoaded, projects]);

  return (
    <div ref={sectionRef} className="relative bg-black overflow-hidden border-b border-white-5">
      {/* Horizontal Container */}
      <div
        ref={scrollRef}
        className="flex flex-col md:flex-row h-auto md:h-screen w-full md:w-max select-none"
      >
        {/* Intro Panel */}
        <div className="w-full md:w-sixty-vw h-half-vh md:h-full flex flex-col justify-center pl-12 md:pl-28 pr-4 md:pr-8 border-r border-white-5 bg-black shrink-0">
          <span className="font-mono text-xs text-accent tracking-widest uppercase mb-4">
            02 // SELECTED WORK
          </span>
          <h2 className="font-black tracking-tighter uppercase leading-[0.8] m-0 font-sans whitespace-nowrap" style={{ fontSize: '8.5vw', whiteSpace: 'nowrap' }}>
            CRAFTED
            <br />
            PRODUCTS
          </h2>
          <p className="max-w-sm text-base md:text-lg text-secondary mt-6 leading-relaxed font-mono">
            Every application built from the ground up, optimized for maximum capability, scale, and high-fidelity visuals.
          </p>
        </div>

        {/* Dynamic Project Cards */}
        {projects.map((project, idx) => {
          // Determine challenge/solution grid texts
          let leftTitle = 'CONCEPT';
          let leftText = project.short_description;
          let rightTitle = 'STATUS';
          let rightText = `Build status: ${project.status}. Released under ${project.slug}.`;

          if (project.slug === 'projex') {
            leftTitle = 'THE CHALLENGE';
            leftText = 'Solving operational concurrency conflicts and state desync across fast websocket channels.';
            rightTitle = 'THE SOLUTION';
            rightText = 'Implemented OT (Operational Transformation) paired with a high-throughput Redis state manager.';
          } else if (project.slug === 'projam') {
            leftTitle = 'THE HIGHLIGHT';
            leftText = 'Custom workspace layout containing interactive task lanes, deployment metrics, and team chats.';
            rightTitle = 'FUTURE INTEGRATION';
            rightText = 'Full CI/CD triggers directly from the task card (Vercel, AWS integrations).';
          } else if (project.slug === 'custom-deploy') {
            leftTitle = 'CORE CONCEPT';
            leftText = 'Zero-config builds using isolated server sandboxes and fast asset indexing.';
            rightTitle = 'STATUS';
            rightText = 'In architectural planning. Deployment slots allocated under dhruvjaviya.dev.';
          }

          const projectIndexStr = `${idx + 1}`.padStart(2, '0');
          const totalProjectsStr = `${projects.length}`.padStart(2, '0');

          return (
            <div 
              key={project.id || idx} 
              className="project-card w-full md:w-viewport h-auto md:h-full flex flex-col justify-center px-6 py-16 md:p-20 border-r border-white-5 bg-dark-2 shrink-0"
              style={{ backgroundColor: idx % 2 === 1 ? '#000000' : '#0a0a0a' }}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-center h-full max-w-7xl mx-auto w-full">
                {/* Left Content */}
                <div className="md:col-span-5 flex flex-col justify-center gap-8">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-caption bg-white-10 border border-white-10 px-2 py-1 rounded text-accent">
                      {project.category || 'DEVELOPMENT'}
                    </span>
                    <span className="font-mono text-xs text-secondary">{projectIndexStr} / {totalProjectsStr}</span>
                  </div>

                  <h3 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none m-0 font-sans">
                    {project.name}
                  </h3>

                  <p className="text-xs md:text-sm text-secondary leading-relaxed max-w-md">
                    {project.short_description}
                  </p>

                  {/* Grid Features */}
                  <div 
                    className="grid grid-cols-2 gap-6 text-caption font-mono border border-white-10 p-5 rounded-2xl shadow-lg"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                  >
                    <div>
                      <span className="text-white block font-bold">{leftTitle}</span>
                      <span className="text-secondary text-[11px] md:text-xs mt-1 block">{leftText}</span>
                    </div>
                    <div>
                      <span className="text-accent block font-bold">{rightTitle}</span>
                      <span className="text-secondary text-[11px] md:text-xs mt-1 block">{rightText}</span>
                    </div>
                  </div>

                  {/* Stack Badges */}
                  <div className="flex flex-wrap gap-2 text-caption font-mono text-secondary">
                    {project.tech_stack && project.tech_stack.map((tech: string, tIdx: number) => (
                      <span 
                        key={tIdx} 
                        style={{
                          padding: '6px 14px',
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          display: 'inline-block',
                          lineHeight: '1',
                          color: '#e2e8f0'
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  {(() => {
                    const pType = (project.project_type || project.backend_api_url || 'website').toLowerCase();
                    const dUrl = project.download_url || project.demo_url || '';
                    const isAppOrSoftware = pType === 'app' || pType === 'software' || Boolean(dUrl);

                    return (
                      <div className="flex gap-4 items-center pt-2">
                        <Magnetic>
                          {isAppOrSoftware ? (
                            <a
                              href={dUrl || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                              className="flex items-center gap-2 text-xs font-mono transition-all duration-300"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12px', backgroundColor: '#ffffff', color: '#000000', padding: '12px 24px', borderRadius: '9999px', textDecoration: 'none', fontWeight: 'bold' }}
                              data-cursor="pointer"
                            >
                              {pType === 'app' ? <Smartphone size={14} /> : <Download size={14} />}
                              {pType === 'app' ? 'DOWNLOAD APK' : 'DOWNLOAD FILE'}
                            </a>
                          ) : (
                            <a
                              href={`/projects/${project.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 text-xs font-mono transition-all duration-300"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12px', backgroundColor: '#ffffff', color: '#000000', padding: '12px 24px', borderRadius: '9999px', textDecoration: 'none', fontWeight: 'bold' }}
                              data-cursor="pointer"
                            >
                              <ExternalLink size={14} /> VISIT SITE
                            </a>
                          )}
                        </Magnetic>
                        {project.github_url && (
                          <Magnetic>
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 text-xs font-mono transition-all duration-300"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12px', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff', backgroundColor: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', padding: '12px 24px', borderRadius: '9999px', textDecoration: 'none' }}
                              data-cursor="pointer"
                            >
                              <GithubIcon /> REPOSITORY
                            </a>
                          </Magnetic>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Right Graphic: Dynamic Image */}
                <div 
                  className={`md:col-span-7 flex items-center justify-center relative border border-white-10 rounded-3xl h-graphic-sm md:h-graphic-lg overflow-hidden shadow-2xl group ${project.status !== 'Published' ? 'opacity-40' : ''}`}
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
                >
                  {project.thumbnail_url ? (
                    <img 
                      src={project.thumbnail_url} 
                      alt={`${project.name} Workspace Mockup`} 
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      style={{ filter: 'brightness(0.85)' }}
                    />
                  ) : (
                    <div className="w-16 h-16 border-2 border-dashed border-white-20 rounded-full flex items-center justify-center animate-spin" style={{ animationDuration: '10s' }}>
                      <Cpu size={24} className="text-secondary" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
