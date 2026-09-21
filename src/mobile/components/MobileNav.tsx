import { useState } from 'react';
import { Menu, X, FileText, ArrowRight } from 'lucide-react';

interface MobileNavProps {
  resumeUrl?: string;
}

export default function MobileNav({ resumeUrl }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: 'ABOUT & METRICS', href: '#mobile-about' },
    { label: 'TIMELINE & HISTORY', href: '#mobile-timeline' },
    { label: 'FEATURED PROJECTS', href: '#mobile-projects' },
    { label: 'LIVE APPLICATIONS', href: '#mobile-apps' },
    { label: 'ENGINEERING STACK', href: '#mobile-tech' },
    { label: 'GET IN TOUCH', href: '#mobile-contact' },
  ];

  const handleNavClick = (href: string) => {
    setIsOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="mobile-nav-header">
      {/* Brand Logo */}
      <a href="#" className="mobile-nav-logo">
        <span>DHRUV JAVIYA</span>
        <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.8)] shrink-0" />
      </a>

      {/* Header Controls */}
      <div className="flex items-center gap-2">
        {resumeUrl && (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-btn-primary"
            style={{ padding: '6px 12px', fontSize: '11px' }}
          >
            <FileText size={13} />
            <span>RESUME</span>
          </a>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-white bg-transparent hover:bg-white/10 border border-white/20 rounded-xl active:bg-white/15 transition-colors shrink-0"
          aria-label="Toggle Navigation Menu"
        >
          {isOpen ? <X size={18} className="text-white" /> : <Menu size={18} className="text-white" />}
        </button>
      </div>

      {/* Drawer Overlay */}
      {isOpen && (
        <div className="mobile-nav-drawer animate-fadeIn">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleNavClick(link.href)}
                className="flex items-center justify-between text-left py-3 px-4 rounded-xl text-xs font-mono font-bold text-white hover:text-purple-300 hover:bg-white/5 border border-transparent hover:border-purple-500/20 active:bg-white/10 transition-all"
              >
                <span>{link.label}</span>
                <ArrowRight size={14} className="text-purple-400" />
              </button>
            ))}
          </nav>

          {resumeUrl && (
            <div className="pt-2 border-t border-white/10 mt-1">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-btn-primary w-full"
              >
                <FileText size={15} />
                <span>DOWNLOAD RESUME (PDF)</span>
              </a>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
