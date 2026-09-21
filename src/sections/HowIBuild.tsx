import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lightbulb, LayoutTemplate, FileCode2, Terminal, CheckCircle2, CloudUpload } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface Step {
  title: string;
  icon: any;
  desc: string;
  detail: string;
}

const steps: Step[] = [
  {
    title: 'IDEA',
    icon: Lightbulb,
    desc: 'Translating product goals into explicit functional specifications.',
    detail: 'Requirement mapping, concurrency profiles, and scale definitions.',
  },
  {
    title: 'DESIGN',
    icon: LayoutTemplate,
    desc: 'Drafting high-fidelity components and typography structures.',
    detail: 'Swiss grids, dynamic user hierarchies, and animation mockups.',
  },
  {
    title: 'ARCHITECTURE',
    icon: FileCode2,
    desc: 'Structuring models, API endpoints, and real-time state routing.',
    detail: 'Websocket adapter plans, database models, and service containers.',
  },
  {
    title: 'DEVELOPMENT',
    icon: Terminal,
    desc: 'Writing clean TypeScript and designing modular component layouts.',
    detail: 'Pure functions, reusable custom hooks, and optimized layout files.',
  },
  {
    title: 'TESTING',
    icon: CheckCircle2,
    desc: 'Ensuring stability under simulated load and strict edge cases.',
    detail: 'Integrations tests, performance checks, and bundle validation.',
  },
  {
    title: 'DEPLOYMENT',
    icon: CloudUpload,
    desc: 'Containerizing servers and shipping to highly available CDN edges.',
    detail: 'Docker, GitHub actions pipelines, and SSL configurations.',
  },
];

export default function HowIBuild() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Grow the purple glowing line as user scrolls through the section
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 30%',
            end: 'bottom 80%',
            scrub: true,
          },
        }
      );

      // For each step: start icon + text dim, brighten ONCE when step
      // reaches the centre of the viewport — and stays bright forever after.
      const stepItems = containerRef.current!.querySelectorAll('.build-step');

      stepItems.forEach((item) => {
        const content = item.querySelector<HTMLElement>('.build-step-content');
        const iconRing = item.querySelector<HTMLElement>('.timeline-icon');
        const iconInner = item.querySelector<HTMLElement>('.timeline-icon-inner');

        // Set dim initial state via GSAP (no inline style conflict)
        if (content) gsap.set(content, { opacity: 0.15 });
        if (iconRing) gsap.set(iconRing, {
          borderColor: 'rgba(255,255,255,0.12)',
          backgroundColor: '#050505',
        });
        if (iconInner) gsap.set(iconInner, { color: 'rgba(255,255,255,0.25)' });

        // Single one-shot trigger: fires once when item centre crosses 55% viewport
        ScrollTrigger.create({
          trigger: item,
          start: 'top 60%',    // item top hits 60% from top of viewport
          once: true,           // ← fires ONCE and never reverses
          onEnter: () => {
            // Brighten text
            if (content) {
              gsap.to(content, { opacity: 1, duration: 0.55, ease: 'power2.out' });
            }
            // Icon ring: white bg + purple border + glow
            if (iconRing) {
              gsap.to(iconRing, {
                borderColor: '#8b5cf6',
                backgroundColor: '#ffffff',
                boxShadow: '0 0 18px rgba(139,92,246,0.55)',
                scale: 1.12,
                duration: 0.45,
                ease: 'power2.out',
              });
            }
            // Icon symbol: purple colour
            if (iconInner) {
              gsap.to(iconInner, {
                color: '#8b5cf6',
                duration: 0.45,
                ease: 'power2.out',
              });
            }
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="how-i-build"
      ref={containerRef}
      className="relative bg-dark-2 border-b border-white-5 py-24 md:py-36 px-6 md:px-16 text-white"
    >
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Section Title */}
        <div className="flex flex-col items-center gap-3 text-center mb-20">
          <span className="font-mono text-xs text-accent tracking-widest uppercase">03 // ENGINEERING PROCESS</span>
          <h2 className="text-massive-6 md:text-massive-7 font-black tracking-tighter uppercase leading-none m-0 font-sans">
            HOW I BUILD
          </h2>
          <p className="max-w-md text-sm text-secondary mt-4 leading-relaxed font-mono">
            A standardized, strict workflow engineered to produce fast, scale-ready systems.
          </p>
        </div>

        {/* Timeline Core */}
        <div className="relative w-full flex flex-col gap-16 md:gap-24">
          {/* Static gray line path */}
          <div className="absolute timeline-track top-0 bottom-0 w-line bg-white-10 -translate-x-1/2" />

          {/* Glowing laser path */}
          <div
            ref={lineRef}
            className="absolute timeline-track top-0 bottom-0 bg-accent -translate-x-1/2 origin-top"
            style={{ width: '2px', transform: 'scaleY(0)', boxShadow: '0 0 8px #8b5cf6' }}
          />

          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isEven = idx % 2 === 0;

            return (
              <div
                key={idx}
                className="build-step flex flex-col md:flex-row w-full items-start md:items-center relative"
              >
                {/* Timeline Icon Ring */}
                <div
                  className="absolute timeline-icon top-2 md:top-1/2 -translate-x-1/2 -translate-y-1/2 z-content"
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.12)',
                    backgroundColor: '#050505',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px',
                    boxSizing: 'border-box',
                  }}
                >
                  <Icon
                    size={18}
                    className="timeline-icon-inner"
                    style={{ color: 'rgba(255,255,255,0.25)' }}
                  />
                </div>

                {/* Text Content */}
                <div
                  className={`build-step-content w-full md:w-fortyfive-percent pl-12 md:pl-0 flex flex-col ${
                    isEven
                      ? 'md:text-right md:items-end md:ml-auto md:order-last'
                      : 'md:text-left md:items-start md:mr-auto'
                  } gap-2`}
                >
                  <span className="font-mono text-caption tracking-widest text-accent font-bold">
                    STEP 0{idx + 1}
                  </span>
                  <h3 className="text-xl font-black text-white m-0 tracking-tight font-sans">
                    {step.title}
                  </h3>
                  <p className="text-sm text-secondary m-0 leading-relaxed max-w-sm">
                    {step.desc}
                  </p>
                  <div className="text-mono-sm font-mono text-white/40 mt-1 uppercase tracking-wide">
                    {step.detail}
                  </div>
                </div>

                {/* Spacer for desktop layout grid alignment */}
                <div className="hidden md:block md:w-fortyfive-percent" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
