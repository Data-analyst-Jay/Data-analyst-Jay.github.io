
import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import CTAButton from './CTAButton';
import ProfileImage from './ProfileImage';

const roles = ['Data Analyst', 'ML Enthusiast', 'AI Agent Builder', 'Future AgriTech Founder'];

const Hero: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedRole, setTypedRole] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(motionPreference.matches);
    updatePreference();
    motionPreference.addEventListener('change', updatePreference);
    return () => motionPreference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedRole(roles[0]);
      setIsDeleting(false);
      setRoleIndex(0);
      return;
    }

    const currentRole = roles[roleIndex];
    let timeout: number;

    if (!isDeleting && typedRole.length < currentRole.length) {
      timeout = window.setTimeout(() => setTypedRole(currentRole.slice(0, typedRole.length + 1)), 85);
    } else if (!isDeleting) {
      timeout = window.setTimeout(() => setIsDeleting(true), 1250);
    } else if (typedRole.length > 0) {
      timeout = window.setTimeout(() => setTypedRole(currentRole.slice(0, typedRole.length - 1)), 42);
    } else {
      timeout = window.setTimeout(() => {
        setIsDeleting(false);
        setRoleIndex((roleIndex + 1) % roles.length);
      }, 240);
    }

    return () => window.clearTimeout(timeout);
  }, [isDeleting, prefersReducedMotion, roleIndex, typedRole]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    type NetworkNode = { x: number; y: number; vx: number; vy: number };
    let nodes: NetworkNode[] = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frameId = 0;
    let lastFrame = 0;
    let pointerX = -1;
    let pointerY = -1;
    let pointerActive = false;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, mobileQuery.matches ? 1.25 : 1.75);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const area = width * height;
      const minimum = mobileQuery.matches ? 18 : 30;
      const maximum = mobileQuery.matches ? 34 : 66;
      const spacing = mobileQuery.matches ? 15500 : 12500;
      const count = Math.min(maximum, Math.max(minimum, Math.floor(area / spacing)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
      }));
      lastFrame = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointerX = event.clientX - bounds.left;
      pointerY = event.clientY - bounds.top;
      pointerActive = pointerX >= 0 && pointerX <= bounds.width && pointerY >= 0 && pointerY <= bounds.height;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const draw = (timestamp: number) => {
      const mobile = mobileQuery.matches;
      const frameInterval = mobile ? 48 : 32;
      if (!motionQuery.matches && timestamp - lastFrame < frameInterval) {
        frameId = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = timestamp;
      context.clearRect(0, 0, width, height);

      if (!motionQuery.matches) {
        for (const node of nodes) {
          node.x += node.vx;
          node.y += node.vy;

          if (pointerActive) {
            const dx = pointerX - node.x;
            const dy = pointerY - node.y;
            const distance = Math.hypot(dx, dy);
            if (distance > 0 && distance < 150) {
              const influence = (1 - distance / 150) * 0.009;
              node.vx += dx * influence;
              node.vy += dy * influence;
            }
          }

          node.vx = Math.max(-0.3, Math.min(0.3, node.vx * 0.995));
          node.vy = Math.max(-0.3, Math.min(0.3, node.vy * 0.995));
          if (node.x < 0 || node.x > width) node.vx *= -1;
          if (node.y < 0 || node.y > height) node.vy *= -1;
          node.x = Math.max(0, Math.min(width, node.x));
          node.y = Math.max(0, Math.min(height, node.y));
        }
      }

      const maxDistance = mobile ? 105 : 135;
      context.strokeStyle = `hsl(${accent})`;
      for (let first = 0; first < nodes.length; first += 1) {
        for (let second = first + 1; second < nodes.length; second += 1) {
          const a = nodes[first];
          const b = nodes[second];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < maxDistance) {
            context.globalAlpha = ((1 - distance / maxDistance) * 0.24) + 0.025;
            context.lineWidth = 0.8;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      context.fillStyle = `hsl(${accent})`;
      context.globalAlpha = 0.38;
      for (const node of nodes) {
        context.beginPath();
        context.arc(node.x, node.y, 1.45, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      if (!motionQuery.matches) frameId = window.requestAnimationFrame(draw);
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    frameId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <section className="min-h-screen pt-24 md:pt-32 relative overflow-hidden pb-16">
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 h-full w-full pointer-events-none" />
      <div className="absolute inset-0 z-[1] bg-grid-pattern opacity-[0.03] pointer-events-none"></div>
      
      <div className="container-custom relative z-10 h-full flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="md:col-span-7 space-y-6 animate-fade-in">
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-portfolio-light leading-tight">
              Jaynarayan <span className="text-portfolio-accent">Gehlot</span>
            </h1>
            
            <p
              aria-label={roles[roleIndex]}
              className="text-xl md:text-2xl text-portfolio-muted max-w-2xl leading-relaxed min-h-[1.5em]"
            >
              <span>{typedRole}</span>
              <span aria-hidden="true" className="ml-1 inline-block h-[1em] w-0.5 translate-y-[0.12em] bg-portfolio-accent animate-pulse" />
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <CTAButton href="#projects" variant="primary">
                View My Projects
                <ChevronRight size={18} />
              </CTAButton>
              
              <CTAButton href="https://drive.google.com/uc?export=download&id=1qzZvbrhrQp0KYH-hLu3hn_XRChmvbu3x" variant="secondary">
                Download Resume
              </CTAButton>
            </div>
            
            <div className="inline-flex items-center gap-x-2 text-lg md:text-xl text-portfolio-muted pt-6 pb-8 md:pb-0">
              <div className="w-12 h-0.5 bg-portfolio-accent/30"></div>
              <span>Graduate from IIT Patna | Computer Science & Data Analytics</span>
            </div>
          </div>
          
          <div className="md:col-span-5 order-first md:order-last">
            <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto">
              <ProfileImage className="animate-fade-in" />
              
              <div className="absolute -z-10 inset-0 bg-gradient-to-tr from-portfolio-accent/20 to-transparent rounded-full blur-3xl opacity-20"></div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center animate-bounce hidden md:flex">
        <div className="text-portfolio-muted text-base">Scroll down</div>
        <ChevronRight className="rotate-90 text-portfolio-accent mt-1" size={18} />
      </div>
    </section>
  );
};

export default Hero;
