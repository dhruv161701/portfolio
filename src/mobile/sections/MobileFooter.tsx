import { useState, useEffect } from 'react';
import { Mail, Phone, FileText, Copy, Check, Send } from 'lucide-react';
import { apiUrl } from '../../config/api';

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function MobileFooter() {
  const [socials, setSocials] = useState({
    github: 'https://github.com/dhruv161701',
    linkedin: 'https://www.linkedin.com/in/dhruv-javiya',
    phone: '+91 9979314340',
    email: 'javiyadhruv80@gmail.com',
    resume: ''
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch(apiUrl('/api/socials'))
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setSocials(d); })
      .catch(() => {});
  }, []);

  const handleCopy = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <footer id="mobile-contact" className="mobile-section relative">
      {/* Toast Notification */}
      {copiedKey && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-purple-600 text-white font-mono font-bold text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <Check size={14} />
          <span>COPIED TO CLIPBOARD!</span>
        </div>
      )}

      {/* Section Header */}
      <div className="mobile-section-header">
        <div className="mobile-tag-badge">
          <Mail size={14} className="shrink-0" />
          <span>GET IN TOUCH</span>
        </div>
        <h2 className="mobile-section-title">
          LET'S CONNECT
        </h2>
        <p className="text-xs text-gray-300 leading-relaxed m-0 font-body">
          Open for full-stack engineering roles, technical advisory, and collaborative projects.
        </p>
      </div>

      {/* Quick Action Cards */}
      <div className="flex flex-col gap-3 min-w-0">
        {/* Email Card */}
        {socials.email && (
          <div className="mobile-card flex-row items-center justify-between">
            <a href={`mailto:${socials.email}`} className="flex items-center gap-3 min-w-0 shrink">
              <div className="p-2.5 bg-purple-950/80 border border-purple-500/40 rounded-xl text-purple-300 shrink-0">
                <Mail size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-mono text-purple-300 font-bold uppercase">EMAIL</span>
                <span className="text-xs font-mono font-bold text-white truncate">{socials.email}</span>
              </div>
            </a>
            <button
              onClick={() => handleCopy(socials.email, 'email')}
              className="p-2 text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl shrink-0 active:scale-95 transition-all"
              title="Copy Email"
            >
              {copiedKey === 'email' ? <Check size={16} className="text-purple-400" /> : <Copy size={16} />}
            </button>
          </div>
        )}

        {/* Phone Card */}
        {socials.phone && (
          <div className="mobile-card flex-row items-center justify-between">
            <a href={`tel:${socials.phone}`} className="flex items-center gap-3 min-w-0 shrink">
              <div className="p-2.5 bg-purple-950/80 border border-purple-500/40 rounded-xl text-purple-300 shrink-0">
                <Phone size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-mono text-purple-300 font-bold uppercase">PHONE / WHATSAPP</span>
                <span className="text-xs font-mono font-bold text-white truncate">{socials.phone}</span>
              </div>
            </a>
            <button
              onClick={() => handleCopy(socials.phone, 'phone')}
              className="p-2 text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl shrink-0 active:scale-95 transition-all"
              title="Copy Phone"
            >
              {copiedKey === 'phone' ? <Check size={16} className="text-purple-400" /> : <Copy size={16} />}
            </button>
          </div>
        )}

        {/* Resume PDF Card */}
        {socials.resume && (
          <a
            href={socials.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-btn-primary w-full justify-between"
            style={{ padding: '14px 16px' }}
          >
            <div className="flex items-center gap-3">
              <FileText size={18} />
              <div className="flex flex-col text-left">
                <span className="text-xs font-mono font-bold text-white uppercase">DOWNLOAD RESUME</span>
                <span className="text-[10px] font-mono text-purple-200">PDF FORMAT</span>
              </div>
            </div>
            <Send size={16} className="text-white shrink-0" />
          </a>
        )}
      </div>

      {/* Social Icons Row */}
      <div className="flex items-center justify-center gap-4 pt-3 border-t border-white/10">
        {socials.github && (
          <a
            href={socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-btn-outline"
            style={{ padding: '12px' }}
            aria-label="GitHub Profile"
          >
            <GithubIcon />
          </a>
        )}
        {socials.linkedin && (
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-btn-outline"
            style={{ padding: '12px' }}
            aria-label="LinkedIn Profile"
          >
            <LinkedinIcon />
          </a>
        )}
      </div>

      {/* Bottom Copyright */}
      <div className="flex flex-col items-center gap-1 text-center font-mono text-[11px] text-gray-400 pt-2">
        <span>LOC // RAJKOT, GUJARAT, INDIA</span>
        <span>© {new Date().getFullYear()} DHRUV JAVIYA. ALL RIGHTS RESERVED.</span>
      </div>
    </footer>
  );
}
