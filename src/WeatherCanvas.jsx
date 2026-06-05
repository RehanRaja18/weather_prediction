import { useEffect, useRef } from 'react';

// Configuration per weather type
const WEATHER_PARTICLES = {
  rain: {
    count: 250,
    create: () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * -window.innerHeight,
      length: 12 + Math.random() * 8,
      speed: 4 + Math.random() * 2,
      width: 1 + Math.random() * 1,
    }),
    draw: (ctx, p) => {
      ctx.strokeStyle = 'rgba(96,165,250,0.6)';
      ctx.lineWidth = p.width;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y + p.length);
      ctx.stroke();
    },
    update: (p) => {
      p.y += p.speed;
      if (p.y > window.innerHeight) {
        p.y = -p.length;
        p.x = Math.random() * window.innerWidth;
      }
    },
  },
  snow: {
    count: 180,
    create: () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * -window.innerHeight,
      radius: 2 + Math.random() * 2,
      speedX: -0.5 + Math.random(),
      speedY: 1 + Math.random() * 1,
      opacity: 0.6 + Math.random() * 0.4,
    }),
    draw: (ctx, p) => {
      ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    },
    update: (p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      if (p.y > window.innerHeight) {
        p.y = -p.radius;
        p.x = Math.random() * window.innerWidth;
      }
    },
  },
  'fog/drizzle': {
    count: 120,
    create: () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 8 + Math.random() * 12,
      speedX: -0.3 + Math.random() * 0.6,
      opacity: 0.1 + Math.random() * 0.2,
    }),
    draw: (ctx, p) => {
      ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    },
    update: (p) => {
      p.x += p.speedX;
      if (p.x < -p.radius) p.x = window.innerWidth + p.radius;
      if (p.x > window.innerWidth + p.radius) p.x = -p.radius;
    },
  },
  sun: { count: 0 }, // No particles for sun
};

export default function WeatherCanvas({ prediction }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);

  // Initialise particles when prediction changes
  useEffect(() => {
    const cfg = WEATHER_PARTICLES[prediction] || WEATHER_PARTICLES['sun'];
    const particles = [];
    for (let i = 0; i < cfg.count; i++) {
      particles.push(cfg.create());
    }
    particlesRef.current = particles;
  }, [prediction]);

  // Resize canvas on window resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cfg = WEATHER_PARTICLES[prediction] || WEATHER_PARTICLES['sun'];
      if (cfg.count > 0) {
        particlesRef.current.forEach((p) => {
          cfg.draw(ctx, p);
          cfg.update(p);
        });
      }
      animationFrameId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [prediction]);

  return <canvas ref={canvasRef} className="weather-canvas" />;
}
