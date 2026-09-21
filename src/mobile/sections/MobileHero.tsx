import { ArrowDown, Sparkles, Send } from 'lucide-react';
import heroPhoto from '../../assets/hero_photo.png';

export default function MobileHero() {
  const scrollToProjects = () => {
    document.querySelector('#mobile-projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToContact = () => {
    document.querySelector('#mobile-contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="mobile-hero" className="mobile-section relative overflow-hidden">
      {/* Background Photo with 15% Opacity & Proportional Aspect Ratio */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[20px] z-0">
        <img
          src={heroPhoto}
          alt="Dhruv Javiya"
          className="absolute right-0 top-0 h-full w-auto max-w-none object-contain opacity-15 pointer-events-none grayscale"
          style={{ opacity: 0.15, filter: 'grayscale(100%)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d14] via-[#0d0d14]/80 to-transparent" />
      </div>

      {/* Hero Content Layer */}
      <div className="relative z-10 flex flex-col gap-4">
        {/* Main Headline Group */}
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-black uppercase font-sans text-white leading-none m-0">
            DESIGN.
          </h1>
          <h1 className="text-4xl font-black uppercase font-sans leading-none m-0 text-gray-300">
            BUILD.
          </h1>
          <h1 className="text-4xl font-black uppercase font-sans leading-none m-0 text-purple-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]">
            SHIP.
          </h1>
        </div>

        {/* Subtitle Bio Statement */}
        <div className="border-l-2 border-purple-500 pl-3.5 py-1 text-xs text-gray-300 leading-relaxed font-body">
          Turning ambitious ideas into fast, scalable, and production-ready digital products through modern web technologies, clean architecture, and thoughtful engineering.
        </div>

        {/* Action Buttons with Spacing/Margin between them */}
        <div className="flex flex-col gap-3 pt-2">
          <button
            onClick={scrollToProjects}
            className="mobile-btn-primary w-full"
          >
            <Sparkles size={14} />
            <span>EXPLORE PROJECTS</span>
            <ArrowDown size={14} />
          </button>

          <button
            onClick={scrollToContact}
            className="mobile-btn-outline w-full"
          >
            <Send size={14} />
            <span>GET IN TOUCH</span>
          </button>
        </div>

        {/* Status Badge Pill (Positioned BELOW the 2 buttons) */}
        <div className="mobile-tag-badge self-start mt-2">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping shrink-0" />
          <span>SOFTWARE ENGINEER // RAJKOT, INDIA</span>
        </div>
      </div>
    </section>
  );
}
