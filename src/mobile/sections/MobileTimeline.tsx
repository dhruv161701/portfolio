import { useState, useEffect } from 'react';
import { GraduationCap, Briefcase } from 'lucide-react';
import { apiUrl } from '../../config/api';

const defaultEducation = [
  {
    id: 'edu-1',
    year: '2022',
    title: '10TH GRADE — GSEB',
    role: 'Student',
    description: 'Completed 10th Standard in SMT K.K. Dholakiya Schools with strong academic standing.'
  },
  {
    id: 'edu-2',
    year: '2022 — 2025',
    title: 'DIPLOMA IN COMPUTER ENGINEERING',
    role: 'Student',
    description: 'Completed Diploma in Computer Engineering at Marwadi University, Rajkot, focusing on software development fundamentals, algorithms, and web technologies.'
  },
  {
    id: 'edu-3',
    year: '2025 — PRESENT',
    title: 'B.TECH COMPUTER SCIENCE & ENGINEERING',
    role: 'Student Developer',
    description: 'Currently pursuing Bachelor of Technology in Computer Science & Engineering at Marwadi University, building scalable systems and full-stack applications.'
  }
];

export default function MobileTimeline() {
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch(apiUrl('/api/milestones?type=milestone')).then(res => res.ok ? res.json() : []),
      fetch(apiUrl('/api/milestones?type=experience')).then(res => res.ok ? res.json() : []),
    ])
      .then(([eduData, expData]) => {
        setEducation(Array.isArray(eduData) && eduData.length > 0 ? eduData : defaultEducation);
        setExperience(Array.isArray(expData) ? expData : []);
      })
      .catch(() => {
        setEducation(defaultEducation);
        setExperience([]);
      });
  }, []);

  return (
    <section id="mobile-timeline" className="mobile-section">
      {/* 1. EDUCATION TIMELINE */}
      <div className="flex flex-col gap-4">
        <div className="mobile-section-header">
          <div className="mobile-tag-badge">
            <GraduationCap size={14} className="shrink-0" />
            <span>ACADEMIC BACKGROUND</span>
          </div>
          <h2 className="mobile-section-title">
            EDUCATION
          </h2>
        </div>

        {/* Vertical Connected Line */}
        <div className="mobile-timeline-track">
          {education.map((item: any, idx: number) => (
            <div key={item.id || idx} className="mobile-timeline-item">
              {/* Timeline Dot */}
              <span className="mobile-timeline-dot" />

              {/* Year Badge */}
              <span className="mobile-year-badge">
                {item.year}
              </span>

              {/* Title & Degree */}
              <h3 className="text-base font-black text-white uppercase tracking-tight m-0 font-sans">
                {item.title}
              </h3>

              {item.role && (
                <span className="text-xs font-mono text-purple-300 font-medium">
                  {item.role}
                </span>
              )}

              {/* Description */}
              <p className="text-xs text-gray-300 leading-relaxed m-0 font-body">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. WORK EXPERIENCE TIMELINE (Only if genuine database items exist) */}
      {experience.length > 0 && (
        <div className="flex flex-col gap-4 pt-4 border-t border-white/10">
          <div className="mobile-section-header">
            <div className="mobile-tag-badge">
              <Briefcase size={14} className="shrink-0" />
              <span>CAREER PATH</span>
            </div>
            <h2 className="mobile-section-title">
              WORK EXPERIENCE
            </h2>
          </div>

          <div className="mobile-timeline-track">
            {experience.map((item: any, idx: number) => (
              <div key={item.id || idx} className="mobile-timeline-item">
                <span className="mobile-timeline-dot" />

                <span className="mobile-year-badge">
                  {item.year}
                </span>

                <h3 className="text-base font-black text-white uppercase tracking-tight m-0 font-sans">
                  {item.title}
                </h3>

                {item.role && (
                  <span className="text-xs font-mono text-purple-300 font-medium">
                    {item.role}
                  </span>
                )}

                <p className="text-xs text-gray-300 leading-relaxed m-0 font-body">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
