import { useState, useEffect } from 'react';
import { Globe, Smartphone, ExternalLink, Download } from 'lucide-react';
import { parseTechStack } from '../utils/parseTechStack';
import { apiUrl } from '../../config/api';

interface LiveApp {
  id: string;
  name: string;
  description: string;
  type: 'website' | 'app';
  url: string;
  tech_stack: string;
  display_order: number;
}

export default function MobileLiveApps() {
  const [apps, setApps] = useState<LiveApp[]>([]);

  useEffect(() => {
    fetch(apiUrl('/api/live-apps'))
      .then(r => r.ok ? r.json() : [])
      .then(d => setApps(Array.isArray(d) ? d : []))
      .catch(() => setApps([]));
  }, []);

  if (apps.length === 0) return null;

  return (
    <section id="mobile-apps" className="mobile-section">
      {/* Section Header */}
      <div className="mobile-section-header">
        <div className="mobile-tag-badge">
          <Globe size={14} className="shrink-0" />
          <span>PRODUCTION APPS</span>
        </div>
        <h2 className="mobile-section-title">
          LIVE APPLICATIONS
        </h2>
      </div>

      {/* Vertical Stack */}
      <div className="flex flex-col gap-4">
        {apps.map((app: LiveApp) => {
          const isApp = app.type === 'app' || (app.url && app.url.endsWith('.apk'));
          const techList = parseTechStack(app.tech_stack);

          return (
            <div key={app.id} className="mobile-card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 bg-purple-950/80 border border-purple-500/40 rounded-xl text-purple-300 shrink-0">
                    {isApp ? <Smartphone size={16} /> : <Globe size={16} />}
                  </div>
                  <h3 className="text-base font-black uppercase tracking-tight text-white m-0 font-sans">
                    {app.name}
                  </h3>
                </div>

                <span className="mobile-year-badge shrink-0">
                  {isApp ? 'ANDROID APK' : 'WEB APP'}
                </span>
              </div>

              {app.description && (
                <p className="text-xs text-gray-300 leading-relaxed m-0 font-body">
                  {app.description}
                </p>
              )}

              {techList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {techList.map((t, idx) => (
                    <span key={idx} className="mobile-tech-chip">
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {app.url && (
                <div className="pt-2 border-t border-white/10 mt-1">
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-btn-primary"
                    style={{ padding: '8px 14px', fontSize: '11px' }}
                  >
                    {isApp ? <Download size={13} /> : <ExternalLink size={13} />}
                    <span>{isApp ? 'DOWNLOAD APK' : 'LAUNCH APP'}</span>
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
