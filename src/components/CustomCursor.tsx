import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    // Set initial offscreen positions
    gsap.set(dot, { xPercent: -50, yPercent: -50 });
    gsap.set(ring, { xPercent: -50, yPercent: -50 });

    const onMouseMove = (e: MouseEvent) => {
      // Small dot moves instantly
      gsap.to(dot, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.05,
        ease: 'power2.out',
      });

      // Large ring trails smoothly
      gsap.to(ring, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.3,
        ease: 'power3.out',
      });
    };

    const onMouseDown = () => {
      gsap.to(ring, { scale: 0.7, duration: 0.15 });
      gsap.to(dot, { scale: 1.5, duration: 0.15 });
    };

    const onMouseUp = () => {
      gsap.to(ring, { scale: isHovered ? 2.5 : 1, duration: 0.2 });
      gsap.to(dot, { scale: 1, duration: 0.2 });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    // Event delegation for special cursor states
    const handleMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('[data-cursor]');
      if (target) {
        const type = target.getAttribute('data-cursor');
        setIsHovered(true);
        if (type === 'view') {
          setText('VIEW');
          gsap.to(ring, {
            width: 80,
            height: 80,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            mixBlendMode: 'normal',
            borderColor: 'transparent',
            duration: 0.3,
          });
          gsap.to(dot, { opacity: 0, duration: 0.2 });
        } else if (type === 'pointer' || type === 'magnetic') {
          gsap.to(ring, {
            scale: 2.2,
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.08)',
            duration: 0.3,
          });
          gsap.to(dot, {
            backgroundColor: '#8b5cf6',
            scale: 1.5,
            duration: 0.3,
          });
        }
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('[data-cursor]');
      if (target) {
        setIsHovered(false);
        setText('');
        gsap.to(ring, {
          width: 40,
          height: 40,
          scale: 1,
          backgroundColor: 'transparent',
          mixBlendMode: 'difference',
          borderColor: 'rgba(255, 255, 255, 0.6)',
          duration: 0.3,
        });
        gsap.to(dot, {
          opacity: 1,
          backgroundColor: '#fff',
          scale: 1,
          duration: 0.3,
        });
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, [isHovered]);

  return (
    <>
      {/* Small Core Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-dot bg-white rounded-full pointer-events-none z-dot mix-blend-difference hidden md:block"
        style={{ transform: 'translate(-50%, -50%)' }}
      />
      {/* Outer Floating Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-ring border border-white-60 rounded-full pointer-events-none z-ring mix-blend-difference flex items-center justify-center text-caption font-bold text-black tracking-widest overflow-hidden hidden md:flex"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        <span className="transition-opacity duration-200">{text}</span>
      </div>
    </>
  );
}
