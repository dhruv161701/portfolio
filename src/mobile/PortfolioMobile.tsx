import { useState, useEffect } from 'react';
import './mobile.css';
import MobileNav from './components/MobileNav';
import MobileHero from './sections/MobileHero';
import MobileAbout from './sections/MobileAbout';
import MobileTimeline from './sections/MobileTimeline';
import MobileProjects from './sections/MobileProjects';
import MobileLiveApps from './sections/MobileLiveApps';
import MobileEngineering from './sections/MobileEngineering';
import MobileFooter from './sections/MobileFooter';
import { apiUrl } from '../config/api';

export default function PortfolioMobile() {
  const [resumeUrl, setResumeUrl] = useState<string>('');

  useEffect(() => {
    fetch(apiUrl('/api/socials'))
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.resume) {
          setResumeUrl(data.resume);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mobile-portfolio-root min-h-screen selection:bg-purple-600 selection:text-white">
      <MobileNav resumeUrl={resumeUrl} />
      <main className="flex flex-col w-full min-w-0">
        <MobileHero />
        <MobileAbout />
        <MobileTimeline />
        <MobileProjects />
        <MobileLiveApps />
        <MobileEngineering />
      </main>
      <MobileFooter />
    </div>
  );
}

