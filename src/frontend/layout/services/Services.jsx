import React, { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { ArrowRight } from "lucide-react";

import "swiper/css";
import "swiper/css/pagination";
import { redirect } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import FeaturesSection from "../Featurebar/Feature";
const services = [
  {
    name: "Makeup",
    img: "/gallery/bridal1.jpg",
    redirect: "/service/makeup",
  },
  {
    name: "Hair",
    img: "/gallery/hair.jpg",
    redirect: "/service/hair",
  },
  {
    name: "Heena",
    img: "/gallery/images.jfif",
    redirect: "/service/heena",
  },
  {
    name: "Nails",
    img: "/gallery/nail.jpg",
    redirect: "/service/nail",
  },
  {
    name: "Skin",
    img: "/gallery/skin.jpg",
    redirect: "/service/skin",
  },
];

function SparkleCanvas({ active }) {
  const canvasRef = useRef(null);
  const PAD = 12; // canvas extends beyond the card so sparkles can float outside

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrame;
    let particles = [];

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = rect.width;
    const H = rect.height;
    const cardW = W - PAD * 2;
    const cardH = H - PAD * 2;
    const r = cardW / 2; // top semicircle radius

    const side = cardH - r;
    const arc = Math.PI * r;
    const total = side * 2 + arc + cardW;

    // random point on the arch outline + outward direction
    const randomBorderPoint = () => {
      const d = Math.random() * total;
      if (d < side) {
        return { x: PAD, y: PAD + cardH - d, nx: -1, ny: 0 };
      }
      if (d < side + arc) {
        const theta = Math.PI + (d - side) / r;
        return {
          x: PAD + r + Math.cos(theta) * r,
          y: PAD + r + Math.sin(theta) * r,
          nx: Math.cos(theta),
          ny: Math.sin(theta),
        };
      }
      if (d < side * 2 + arc) {
        return {
          x: PAD + cardW,
          y: PAD + r + (d - side - arc),
          nx: 1,
          ny: 0,
        };
      }
      return {
        x: PAD + cardW - (d - side * 2 - arc),
        y: PAD + cardH,
        nx: 0,
        ny: 1,
      };
    };

    const drawStar = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      const flicker = 0.6 + Math.sin(p.twinkle) * 0.4;
      ctx.globalAlpha = Math.max(p.alpha * flicker, 0);
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#FFD76A";
      ctx.fillStyle = p.color;

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s * 2);
      ctx.lineTo(s * 0.35, -s * 0.35);
      ctx.lineTo(s * 2, 0);
      ctx.lineTo(s * 0.35, s * 0.35);
      ctx.lineTo(0, s * 2);
      ctx.lineTo(-s * 0.35, s * 0.35);
      ctx.lineTo(-s * 2, 0);
      ctx.lineTo(-s * 0.35, -s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const colors = ["#FFE9A6", "#FFD76A", "#FFFFFF", "#F5C96B"];

    const spawn = () => {
      const b = randomBorderPoint();
      const speed = Math.random() * 0.5 + 0.15;
      const big = Math.random() < 0.2; // 20% are larger sparkles

      particles.push({
        x: b.x + (Math.random() - 0.5) * 8,
        y: b.y + (Math.random() - 0.5) * 8,
        vx: b.nx * speed + (Math.random() - 0.5) * 0.4,
        vy: b.ny * speed + (Math.random() - 0.5) * 0.4,
        size: big ? Math.random() * 2 + 2.5 : Math.random() * 1.8 + 0.8,
        alpha: 1,
        fade: Math.random() * 0.008 + 0.008, // slower fade = longer life
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.08,
        twinkle: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    // instant burst when hover starts
    for (let i = 0; i < 60; i++) spawn();

    const animate = () => {
      ctx.clearRect(0, 0, W, H);

      // more sparkles every frame
      for (let i = 0; i < 8; i++) spawn();

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.fade;
        p.rotation += p.spin;
        p.twinkle += 0.25;
        drawStar(p);
      });

      particles = particles.filter((p) => p.alpha > 0);
      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      ctx.clearRect(0, 0, W, H);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none z-30"
    />
  );
}

export default function ServicesSection() {
  const navigate = useNavigate();
  const [hoveredIndex, setHoveredIndex] = useState(null);
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        fontFamily: "var(--font-heading--family)",
        backgroundColor: "#00CED1",
        backgroundImage: `
      linear-gradient(rgba(255,255,255,0.15), rgba(255,255,255,0.15)),
      url("/gallery/BS3.jpeg")
    `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* <FeaturesSection /> */}
      <div className="py-3 sm:py-5 px-3 sm:px-5">
        <h2 className="text-4xl sm:text-5xl text-center text-black py-3">
          Our{" "}
          <span className="bg-gradient-to-r from-[#B68A38] via-[#E5C46A] to-[#B68A38] bg-clip-text text-transparent">
            Premium
          </span>{" "}
          Services
        </h2>

        <Swiper
          modules={[Autoplay, Pagination]}
          slidesPerView={1}
          spaceBetween={20}
          loop={true}
          speed={1000}
          autoplay={{
            delay: 1500,
            disableOnInteraction: false,
            pauseOnMouseEnter: false,
          }}
          pagination={{ clickable: true }}
          breakpoints={{
            640: {
              slidesPerView: 2,
              spaceBetween: 20,
            },
            768: {
              slidesPerView: 2,
              spaceBetween: 25,
            },
            1024: {
              slidesPerView: 4,
              spaceBetween: 30,
            },
          }}
          className="services-swiper p-5"
        >
          {services.map((item, index) => (
            <SwiperSlide key={item.name}>
              {/* Outer wrapper: scales on hover, NOT overflow-hidden, so sparkles show */}
              <div
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onTouchStart={() => setHoveredIndex(index)}
                className="relative w-full max-w-[290px] mx-auto h-[450px]
                 transition-transform duration-500
                 hover:scale-105 hover:-translate-y-2"
              >
                <SparkleCanvas active={hoveredIndex === index} />

                {/* Inner card: keeps the clipping for the image */}
                <div
                  onClick={() => navigate(item.redirect)}
                  className="group relative w-full h-full p-3 overflow-hidden
                   border-2 border-[#D9B76E]
                   rounded-t-[150px] rounded-xl
                   shadow-[0_8px_25px_rgba(0,0,0,0.20)]
                   cursor-pointer"
                >
                  <img
                    src={item.img}
                    alt={item.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover
                     transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div
                    className="absolute bottom-0 left-0 right-0 z-10
                     bg-gradient-to-r from-[#B68A38] via-[#E5C46A] to-[#B68A38]
                     flex items-center justify-center gap-3
                     px-4 py-3 border-t border-[#D9B76E]"
                  >
                    <p className="text-[#202020] text-2xl font-bold mb-0">
                      {item.name}
                    </p>

                    <div
                      className="w-9 h-9 shrink-0 rounded-full border border-[#704D16]
                       flex items-center justify-center text-[#704D16]
                       transition-all duration-300
                       group-hover:bg-[#704D16] group-hover:text-white"
                    >
                      <ArrowRight size={19} strokeWidth={2} />
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
