import { useState, useEffect } from 'react';
import { Award, BarChart2 } from 'lucide-react';
import { apiUrl } from '../../config/api';

const defaultStats = [
  { key: 'years_code', value: 5, suffix: '+', label: 'YEARS WRITING CODE' },
  { key: 'uptime', value: 99, suffix: '%', label: 'SYSTEM UP-TIME' },
  { key: 'projects_shipped', value: 24, suffix: '+', label: 'SHIPPED PROJECTS' },
  { key: 'active_users', value: 150, suffix: 'k+', label: 'ACTIVE USER BASE' }
];

export default function MobileAbout() {
  const [stats, setStats] = useState<any[]>(defaultStats);

  useEffect(() => {
    fetch(apiUrl('/api/stats'))
      .then(res => res.ok ? res.json() : defaultStats)
      .then(statsData => {
        if (Array.isArray(statsData) && statsData.length > 0) {
          setStats(statsData);
        } else {
          setStats(defaultStats);
        }
      })
      .catch(() => {
        setStats(defaultStats);
      });
  }, []);

  return (
    <section id="mobile-about" className="mobile-section">
      {/* Section Header */}
      <div className="mobile-section-header">
        <div className="mobile-tag-badge">
          <BarChart2 size={14} className="shrink-0" />
          <span>SYSTEM METRICS</span>
        </div>
        <h2 className="mobile-section-title">
          ENGINEERING METRICS
        </h2>
      </div>

      {/* 2x2 Stats Grid */}
      <div className="mobile-grid-2">
        {stats.map((item: any, idx: number) => (
          <div key={item.id || item.key || idx} className="mobile-metric-card">
            <span className="mobile-metric-val">
              {item.value}{item.suffix}
            </span>
            <span className="mobile-metric-lbl">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* System Philosophy Card */}
      <div className="mobile-card">
        <h3 className="text-xs font-mono text-white font-bold uppercase tracking-wider flex items-center gap-2 m-0">
          <Award size={15} className="text-purple-400 shrink-0" />
          <span>SYSTEM PHILOSOPHY</span>
        </h3>
        <p className="text-xs text-gray-300 leading-relaxed m-0 font-body">
          Specializing in building high-performance web applications, real-time collaboration engines, and robust cloud infrastructure. Committed to writing clean, maintainable code that scales gracefully.
        </p>
      </div>
    </section>
  );
}
