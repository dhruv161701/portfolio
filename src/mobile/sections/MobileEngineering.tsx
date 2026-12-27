import { useState, useEffect } from 'react';
import { Cpu } from 'lucide-react';
import { apiUrl } from '../../config/api';

interface Tech {
  id?: string;
  name: string;
  category: string;
  display_order?: number;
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

export default function MobileEngineering() {
  const [techs, setTechs] = useState<Tech[]>(defaultTechs);

  useEffect(() => {
    fetch(apiUrl('/api/technologies'))
      .then(res => res.ok ? res.json() : defaultTechs)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setTechs(data);
        } else {
          setTechs(defaultTechs);
        }
      })
      .catch(() => setTechs(defaultTechs));
  }, []);

  // Group technologies by category
  const categories: { [key: string]: Tech[] } = {};
  techs.forEach((t) => {
    const cat = t.category || 'General';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(t);
  });

  return (
    <section id="mobile-tech" className="mobile-section">
      {/* Section Header */}
      <div className="mobile-section-header">
        <div className="mobile-tag-badge">
          <Cpu size={14} className="shrink-0" />
          <span>STACK &amp; TOOLS</span>
        </div>
        <h2 className="mobile-section-title">
          ENGINEERING STACK
        </h2>
      </div>

      {/* Category Group List */}
      <div className="flex flex-col gap-3.5">
        {Object.entries(categories).map(([category, items]) => (
          <div key={category} className="mobile-card">
            <div className="flex items-center gap-2">
              <Cpu size={15} className="text-purple-400 shrink-0" />
              <span className="text-xs font-mono text-white font-bold uppercase tracking-wider">
                {category}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {items.map((tech, i) => (
                <div key={tech.id || i} className="mobile-tech-chip">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                  <span>{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
