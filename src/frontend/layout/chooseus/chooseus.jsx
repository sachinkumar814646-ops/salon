import React, { useEffect, useRef, useState } from "react";

const trustItems = [
  {
    icon: "/gallery/Visible Results.png",
    label1: "Visible",
    label2: "Results",
  },
  {
    icon: "/gallery/Majlis Hospitality.png",
    label1: "Majlis",
    label2: "Hospitality",
  },
  {
    icon: "/gallery/Royal-Themed.png",
    label1: "Royal",
    label2: "Themed",
  },
  {
    icon: "/gallery/Dubai Luxury 2.png",
    label1: "Dubai",
    label2: "Luxury",
  },
  {
    icon: "/gallery/_Global Rituals.png",
    label1: "Global",
    label2: "Rituals",
  },
];

// Sparkle Canvas Effect
function SparkleCanvas({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationFrame;
    let particles = [];

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const width = () => canvas.clientWidth;
    const height = () => canvas.clientHeight;

    const createParticle = () => {
      const w = width();
      const h = height();

      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * w * 0.42;

      return {
        x: w / 2 + Math.cos(angle) * radius,
        y: h / 2 + Math.sin(angle) * radius,
        size: Math.random() * 2.5 + 1,
        alpha: 1,
        speed: Math.random() * 0.5 + 0.2,
        angle: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI,
      };
    };

    const drawStar = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;

      ctx.shadowBlur = 12;
      ctx.shadowColor = "#FFD76A";
      ctx.fillStyle = "#FFE9A6";

      ctx.beginPath();
      ctx.moveTo(0, -p.size * 2);
      ctx.lineTo(p.size * 0.35, -p.size * 0.35);
      ctx.lineTo(p.size * 2, 0);
      ctx.lineTo(p.size * 0.35, p.size * 0.35);
      ctx.lineTo(0, p.size * 2);
      ctx.lineTo(-p.size * 0.35, p.size * 0.35);
      ctx.lineTo(-p.size * 2, 0);
      ctx.lineTo(-p.size * 0.35, -p.size * 0.35);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const animate = () => {
      const w = width();
      const h = height();

      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.45;

      // Generate particles only around the circular border
      for (let i = 0; i < 2; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spread = (Math.random() - 0.5) * 10;

        particles.push({
          x: cx + Math.cos(angle) * (radius + spread),
          y: cy + Math.sin(angle) * (radius + spread),
          size: Math.random() * 2 + 1,
          alpha: 1,
          speed: Math.random() * 0.025 + 0.01,
          angle: angle + Math.PI / 2,
          rotation: Math.random() * Math.PI,
        });
      }

      particles.forEach((p) => {
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        p.alpha -= 0.015;
        p.rotation += 0.03;

        drawStar(p);
      });

      particles = particles.filter((p) => p.alpha > 0);

      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      ctx.clearRect(0, 0, width(), height());
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none rounded-full z-20"
    />
  );
}

export default function WhyTrustUs() {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <section
      className="py-10 text-white bg-center bg-cover bg-no-repeat"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url('/gallery/bb.jpeg')",
        fontFamily: "var(--font-heading--family)",
      }}
    >
      <h2 className="text-3xl sm:text-3xl md:text-4xl text-center mb-10 text-[#00CED1]">
        Why Trust Us?
      </h2>

      <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 text-center">
        {trustItems.map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-center cursor-pointer"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            onTouchStart={() => setHoveredIndex(index)}
            onTouchEnd={() => setHoveredIndex(null)}
          >
            {/* Icon Circle + Sparkles */}
            <div
              className="relative max-w-full rounded-full overflow-hidden transition-all duration-500 ease-in-out flex flex-col items-center hover:scale-110 cursor-pointer"
              style={{
                transform: hoveredIndex === index ? "scale(1.08)" : "scale(1)",
                filter:
                  hoveredIndex === index
                    ? "drop-shadow(0 0 12px rgba(255,215,100,0.65))"
                    : "none",
              }}
            >
              <img
                src={item.icon}
                alt={`${item.label1} ${item.label2}`}
                className="w-full h-full "
              />

              <SparkleCanvas active={hoveredIndex === index} />
            </div>

            <p className="text-lg leading-tight text-[#00CED1] mt-2 transition-all duration-300">
              {item.label1}
              <br />
              {item.label2}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
