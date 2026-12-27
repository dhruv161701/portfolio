import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Globe, Download, ExternalLink } from 'lucide-react';
import { apiUrl } from '../config/api';

gsap.registerPlugin(ScrollTrigger);

interface LiveApp {
  id: string;
  name: string;
  description: string;
  type: 'website' | 'app';
  url: string;
  tech_stack: string;
  display_order: number;
}

export default function LiveApps() {
  const [apps, setApps] = useState<LiveApp[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    fetch(apiUrl('/api/live-apps'))
      .then(r => r.json())
      .then(d => { setApps(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Flip-in on scroll entry
  useEffect(() => {
    if (loading || apps.length === 0) return;
    const cards = cardsRef.current.filter(Boolean);
    if (cards.length === 0) return;

    gsap.set(cards, { rotateY: -90, opacity: 0 });

    const ctx = gsap.context(() => {
      gsap.to(cards, {
        rotateY: 0,
        opacity: 1,
        duration: 0.7,
        ease: 'back.out(1.4)',
        stagger: 0.12,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 65%',
          toggleActions: 'play none none none',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [loading, apps]);

  if (!loading && apps.length === 0) return null;

  const techList = (raw: string) =>
    (raw || '').split(',').map(s => s.trim()).filter(Boolean);

  return (
    <section
      id="live-apps"
      ref={sectionRef}
      className="relative bg-black border-b border-white-5 py-24 md:py-32 overflow-hidden"
    >
      {/* Ambient glow */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: '1000px', height: '600px',
        background: 'radial-gradient(ellipse, rgba(139,92,246,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="max-w-6xl mx-auto px-6 md:px-16">
        {/* Heading */}
        <div className="flex flex-col items-center gap-3 mb-16 text-center">
          <span className="font-mono text-xs text-accent tracking-widest uppercase">
            03 // LIVE APPS
          </span>
          <h2
            className="font-black tracking-tighter uppercase leading-none m-0 font-sans text-white"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)' }}
          >
            DEPLOYED &amp; LIVE
          </h2>
          <p className="text-sm text-secondary max-w-md leading-relaxed font-mono mt-1">
            Real apps running in production. Click card to see the stack.
          </p>
        </div>

        {/* Cards grid */}
        {loading ? (
          <div className="flex justify-center gap-6 flex-wrap">
            {[1, 2, 3].map(i => (
              <div key={i} style={{
                width: '440px', height: '220px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)',
              }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '20px' }}>
            {apps.map((app, idx) => (
              <FlipCard
                key={app.id}
                app={app}
                tags={techList(app.tech_stack)}
                cardRef={(el) => { cardsRef.current[idx] = el; }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Flip Card ────────────────────────────────────────────────────────────────

function FlipCard({
  app,
  tags,
  cardRef,
}: {
  app: LiveApp;
  tags: string[];
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  const [flipped, setFlipped] = useState(false);

  // Card body click → flip. Button click → navigate (handled separately via stopPropagation).
  const handleCardClick = () => setFlipped(f => !f);

  return (
    <div
      ref={cardRef}
      onClick={handleCardClick}
      style={{
        width: '440px',
        height: '220px',
        perspective: '1000px',
        cursor: 'pointer',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {/* Inner flipper */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* ── FRONT ──────────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute', inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: '16px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Row: name + type badge + link icon button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                {app.name}
              </span>
              <span style={{
                alignSelf: 'flex-start',
                fontSize: '9px', fontFamily: 'monospace', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.08em',
                padding: '3px 8px', borderRadius: '100px', border: '1px solid',
                borderColor: app.type === 'app' ? 'rgba(251,191,36,0.4)' : 'rgba(139,92,246,0.4)',
                color: app.type === 'app' ? '#fbbf24' : '#a78bfa',
              }}>
                {app.type === 'app' ? 'APP' : 'WEBSITE'}
              </span>
            </div>

            {/* Visit/Download button — click opens URL, doesn't flip */}
            <a
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={app.type === 'app' ? 'Download App' : 'Visit Site'}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '34px', height: '34px', borderRadius: '10px',
                border: '1px solid rgba(139,92,246,0.3)',
                color: '#8b5cf6', background: 'rgba(139,92,246,0.08)',
                flexShrink: 0, transition: 'background 0.2s, border-color 0.2s',
                textDecoration: 'none',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(139,92,246,0.2)';
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(139,92,246,0.6)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(139,92,246,0.08)';
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(139,92,246,0.3)';
              }}
            >
              {app.type === 'app' ? <Download size={14} /> : <ExternalLink size={14} />}
            </a>
          </div>

          {/* Description */}
          <p style={{
            fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.65,
            margin: 0, fontFamily: 'monospace',
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {app.description}
          </p>

          {/* Hint */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{
              fontSize: '9px', color: 'rgba(255,255,255,0.2)',
              fontFamily: 'monospace', letterSpacing: '0.06em',
            }}>
              click card to see stack →
            </span>
          </div>
        </div>

        {/* ── BACK ───────────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute', inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'rgba(139,92,246,0.07)',
            border: '1px solid rgba(139,92,246,0.4)',
            borderRadius: '16px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Tech stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{
              fontSize: '9px', fontFamily: 'monospace', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8b5cf6',
            }}>
              TECH STACK
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {tags.length > 0 ? tags.map((t, i) => (
                <span key={i} style={{
                  fontSize: '10px', fontFamily: 'monospace', fontWeight: 600,
                  padding: '4px 10px', borderRadius: '100px',
                  background: 'rgba(139,92,246,0.15)',
                  border: '1px solid rgba(139,92,246,0.35)', color: '#c4b5fd',
                }}>
                  {t}
                </span>
              )) : (
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>
                  No stack listed
                </span>
              )}
            </div>
          </div>

          {/* Visit/Download button on back */}
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              gap: '7px', padding: '10px 20px',
              background: '#8b5cf6', color: '#fff',
              borderRadius: '10px', textDecoration: 'none',
              fontSize: '11px', fontFamily: 'monospace', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.08em',
              transition: 'background 0.2s',
              alignSelf: 'flex-start',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#7c3aed'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#8b5cf6'; }}
          >
            {app.type === 'app' ? <Download size={13} /> : <Globe size={13} />}
            {app.type === 'app' ? 'Download App' : 'Visit Site'}
          </a>
        </div>
      </div>
    </div>
  );
}
