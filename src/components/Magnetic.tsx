import { useEffect, useRef, ReactElement, cloneElement, Ref } from 'react';
import gsap from 'gsap';

interface MagneticProps {
  children: ReactElement<{ ref?: Ref<HTMLElement>; 'data-cursor'?: string }>;
  range?: number;
  strength?: number;
}

export default function Magnetic({ children, range = 45, strength = 0.35 }: MagneticProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const onMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { left, top, width, height } = element.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;

      // Distance from mouse to center
      const deltaX = clientX - centerX;
      const deltaY = clientY - centerY;
      const distance = Math.hypot(deltaX, deltaY);

      if (distance < range) {
        // Move element slightly toward mouse
        gsap.to(element, {
          x: deltaX * strength,
          y: deltaY * strength,
          duration: 0.4,
          ease: 'power2.out',
        });
      } else {
        // Reset position if mouse moves past range
        gsap.to(element, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1.1, 0.4)',
        });
      }
    };

    const onMouseLeave = () => {
      // Elastic snapback
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'elastic.out(1.2, 0.3)',
      });
    };

    element.addEventListener('mousemove', onMouseMove);
    element.addEventListener('mouseleave', onMouseLeave);

    return () => {
      element.removeEventListener('mousemove', onMouseMove);
      element.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [range, strength]);

  // Clone children to inject reference and data attribute for cursor detection
  return cloneElement(children, {
    ref: containerRef,
    'data-cursor': 'magnetic',
  });
}
