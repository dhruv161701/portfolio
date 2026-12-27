import { useState, useEffect } from 'react';
import { ExternalLink, Download, Smartphone, Code } from 'lucide-react';
import { parseTechStack } from '../utils/parseTechStack';
import { apiUrl } from '../../config/api';

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const defaultProjects = [
  {
    id: '1',
    name: 'PROJEX',
    category: 'REAL-TIME COLLABORATION',
    short_description: 'A real-time co-authoring space connecting developers instantly. Team members can co-build repository files, chat via instant channels, and draft architectures.',
    github_url: 'https://github.com',
    demo_url: 'https://github.com',
    thumbnail_url: '/images/projex.png',
    tech_stack: ['REACT', 'SOCKET.IO', 'REDIS', 'EXPRESS', 'MONGODB'],
    status: 'Published'
  },
  {
    id: '2',
    name: 'PROJAM',
    category: 'WORKSPACE COLLABORATION',
    short_description: 'An integrated hub managing engineering pipelines, visual sprints, and team velocity. Aggregates GitHub issues, deployment metrics, and team scheduling.',
    github_url: 'https://github.com',
    demo_url: 'https://github.com',
    thumbnail_url: '/images/projam.png',
    tech_stack: ['REACT', 'TYPESCRIPT', 'SUPABASE', 'PRISMA', 'POSTGRES'],
    status: 'Published'
  },
  {
    id: '3',
    name: 'CUSTOM DEPLOY',
    category: 'INFRASTRUCTURE & DEPLOYMENT',
    short_description: 'An isolated, high-performance hosting pipeline built to automate workspace deployment. Instantly package, build, and deploy project assets under custom server domains.',
    github_url: '',
    demo_url: '',
    thumbnail_url: '/images/deploy.png',
    tech_stack: ['NODE', 'DOCKER', 'NGINX', 'LINUX'],
    status: 'Published'
  }
];

export default function MobileProjects() {
  const [projects, setProjects] = useState<any[]>(defaultProjects);

  useEffect(() => {
    fetch(apiUrl('/api/projects'))
      .then(res => res.ok ? res.json() : defaultProjects)
      .then(data => {
        const filtered = Array.isArray(data)
          ? data.filter((p: any) => p.status === 'Published' || p.status === 'Draft' || p.published === true)
          : defaultProjects;
        setProjects(filtered.length > 0 ? filtered : defaultProjects);
      })
      .catch(() => setProjects(defaultProjects));
  }, []);

  return (
    <section id="mobile-projects" className="mobile-section">
      {/* Section Header */}
      <div className="mobile-section-header">
        <div className="mobile-tag-badge">
          <Code size={14} className="shrink-0" />
          <span>FEATURED WORK</span>
        </div>
        <h2 className="mobile-section-title">
          SELECTED PROJECTS
        </h2>
      </div>

      {/* Single Column Vertical Card Stack */}
      <div className="flex flex-col gap-4">
        {projects.map((project: any, idx: number) => {
          const techArray = parseTechStack(project.tech_stack);
          const downloadUrl = project.download_url || project.demo_url || project.project_url;
          const isApkDownload = downloadUrl && (downloadUrl.endsWith('.apk') || project.project_type === 'app' || (project.category && project.category.toLowerCase().includes('mobile')));

          return (
            <div key={project.id || idx} className="mobile-card">
              {/* Thumbnail Image */}
              {project.thumbnail_url && (
                <div className="w-full h-44 rounded-xl overflow-hidden bg-black/60 border border-white/10 shrink-0">
                  <img
                    src={project.thumbnail_url}
                    alt={project.name}
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
              )}

              {/* Category & Title */}
              <div className="flex flex-col gap-1 min-w-0">
                <span className="mobile-year-badge self-start">
                  {project.category || 'SOFTWARE PROJECT'}
                </span>
                <h3 className="text-lg font-black uppercase tracking-tight text-white m-0 font-sans">
                  {project.name}
                </h3>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-300 leading-relaxed m-0 font-body">
                {project.short_description || project.long_description}
              </p>

              {/* Tech Stack Badges */}
              {techArray.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {techArray.map((tech: string, i: number) => (
                    <span key={i} className="mobile-tech-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons Bar */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 mt-1">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-btn-outline"
                    style={{ padding: '8px 14px', fontSize: '11px' }}
                  >
                    <GithubIcon />
                    <span>SOURCE CODE</span>
                  </a>
                )}

                {isApkDownload ? (
                  <a
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-btn-primary"
                    style={{ padding: '8px 14px', fontSize: '11px' }}
                  >
                    <Smartphone size={14} />
                    <Download size={13} />
                    <span>DOWNLOAD APK</span>
                  </a>
                ) : project.demo_url ? (
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-btn-primary"
                    style={{ padding: '8px 14px', fontSize: '11px' }}
                  >
                    <ExternalLink size={14} />
                    <span>LIVE DEMO</span>
                  </a>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
