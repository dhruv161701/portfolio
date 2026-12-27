import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FileText, Mail, Phone, Copy, Check, X } from 'lucide-react';
import ParticlesBg from '../components/ParticlesBg';
import Magnetic from '../components/Magnetic';
import { apiUrl } from '../config/api';

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Footer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [socials, setSocials] = useState({
    github: 'https://github.com/dhruv161701',
    linkedin: 'https://www.linkedin.com/in/dhruv-javiya',
    phone: '+91 9979314340',
    email: 'javiyadhruv80@gmail.com',
    resume: ''
  });   
  const [modalData, setModalData] = useState<{ type: 'phone' | 'email'; value: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(apiUrl('/api/socials'))
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d) setSocials(d);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (modalData) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [modalData]);

  const handleContactClick = (e: React.MouseEvent, type: 'phone' | 'email', val: string) => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
      return; // Default mobile link action runs
    }
    e.preventDefault();
    setModalData({ type, value: val });
    setCopied(false);
  };

  const copyToClipboard = () => {
    if (!modalData) return;
    navigator.clipboard.writeText(modalData.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.footer-title-line', {
        yPercent: 105,
      }, {
        yPercent: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={containerRef} className="relative bg-black text-white py-24 md:py-36 px-6 md:px-16 overflow-hidden border-t border-white-5 flex flex-col justify-between" style={{ minHeight: '90vh' }}>
      {/* Dynamic dust background */}
      <ParticlesBg />

      {/* Grid Container */}
      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col justify-center items-center relative z-content">
        {/* Massive Stretched Typography */}
        <h2 className="text-massive-1 md:text-massive-2 font-black tracking-tighter uppercase leading-[0.8] text-center m-0 font-sans select-none flex flex-col items-center">
          <span className="overflow-hidden block py-2">
            <span className="footer-title-line block">LET'S BUILD</span>
          </span>
          <span className="overflow-hidden block py-2">
            <span className="footer-title-line block text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white-40">
              TOGETHER.
            </span>
          </span>
        </h2>
      </div>

      {/* Footer Navigation & Social Links */}
      <div className="max-w-7xl mx-auto w-full border-t border-white-10 pt-12 flex flex-col md:flex-row justify-between items-center gap-6 relative z-content">
        <span className="font-mono text-xs text-secondary">
          THANK YOU FOR SCROLLING.
        </span>

        {/* Social Icons Row */}
        <div className="flex gap-6">
          <Magnetic>
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white-10 rounded-full flex items-center justify-center transition-colors duration-300 social-link text-white hover:border-accent hover:text-accent"
              style={{ width: '48px', height: '48px' }}
              aria-label="GitHub Profile"
            >
              <GithubIcon />
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={`mailto:${socials.email}`}
              onClick={(e) => handleContactClick(e, 'email', socials.email)}
              className="border border-white-10 rounded-full flex items-center justify-center transition-colors duration-300 social-link text-white hover:border-accent hover:text-accent"
              style={{ width: '48px', height: '48px' }}
              aria-label="Send Email"
              data-cursor="pointer"
            >
              <Mail size={20} />
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white-10 rounded-full flex items-center justify-center transition-colors duration-300 social-link text-white hover:border-accent hover:text-accent"
              style={{ width: '48px', height: '48px' }}
              aria-label="LinkedIn Profile"
            >
              <LinkedinIcon />
            </a>
          </Magnetic>
          {socials.phone && (
            <Magnetic>
              <a
                href={`tel:${socials.phone.replace(/\s+/g, '')}`}
                onClick={(e) => handleContactClick(e, 'phone', socials.phone)}
                className="border border-white-10 rounded-full flex items-center justify-center transition-colors duration-300 social-link text-white hover:border-accent hover:text-accent"
                style={{ width: '48px', height: '48px' }}
                aria-label="Call Phone"
              >
                <Phone size={20} />
              </a>
            </Magnetic>
          )}
          {socials.resume && (
            <Magnetic>
              <a
                href={socials.resume}
                target="_blank"
                rel="noopener noreferrer"
                download="Resume_Dhruv_Javiya.pdf"
                className="border border-white-10 rounded-full flex items-center justify-center transition-colors duration-300 social-link text-white hover:border-accent hover:text-accent"
                style={{ width: '48px', height: '48px' }}
                aria-label="Download Resume"
              >
                <FileText size={20} />
              </a>
            </Magnetic>
          )}
        </div>

        <div className="font-mono text-xs text-secondary flex gap-2">
          <span>PORTFOLIO v2.6 // MADE BY DHRUV JAVIYA</span>
        </div>
      </div>

      {/* Modal Popup for Desktop Contact Info */}
      {modalData && (
        <div 
          onClick={() => setModalData(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#0c0c0f',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '24px',
              padding: '32px',
              width: '100%',
              maxWidth: '420px',
              textAlign: 'center',
              boxShadow: '0 30px 60px rgba(0, 0, 0, 0.8)',
              position: 'relative'
            }}
          >
            {/* Close button */}
            <button 
              onClick={() => setModalData(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.4)',
                cursor: 'pointer',
                padding: '6px'
              }}
            >
              <X size={18} />
            </button>

            {/* Icon & Label */}
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'rgba(139, 92, 246, 0.08)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: '#8b5cf6'
            }}>
              {modalData.type === 'phone' ? <Phone size={24} /> : <Mail size={24} />}
            </div>

            <h3 style={{
              fontSize: '11px',
              fontFamily: 'monospace',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.4)',
              margin: '0 0 8px 0'
            }}>
              {modalData.type === 'phone' ? 'Phone Number' : 'Email Address'}
            </h3>

            <p style={{
              fontSize: '18px',
              fontWeight: 700,
              color: '#ffffff',
              margin: '0 0 24px 0',
              fontFamily: 'var(--font-sans)',
              wordBreak: 'break-all'
            }}>
              {modalData.value}
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                onClick={copyToClipboard}
                style={{
                  width: '100%',
                  background: copied ? '#10b981' : '#ffffff',
                  color: copied ? '#ffffff' : '#000000',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px 20px',
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'background 0.3s, color 0.3s'
                }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>

              <a 
                href={modalData.type === 'phone' ? `tel:${modalData.value.replace(/\s+/g, '')}` : `mailto:${modalData.value}`}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.04)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '14px 20px',
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'background 0.3s, border-color 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                }}
              >
                {modalData.type === 'phone' ? 'Launch Call App' : 'Launch Mail App'}
              </a>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
