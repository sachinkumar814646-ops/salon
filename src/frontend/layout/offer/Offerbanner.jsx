import React, { useEffect, useState } from "react";

const API_URL =
  "https://jumeirah.premierwebtechservices.com/backend/api/site/banners/latest";

export default function Banner() {
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (data.success) {
          setBanner(data.data);
        }
      } catch (error) {
        console.error("Banner fetch failed", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBanner();
  }, []);

  if (loading || !banner?.background_image_url) return null;

  return (
    <div
      className="w-full relative"
      style={{
        fontFamily: "var(--font-heading--family)",
      }}
    >
      <div
        className="absolute top-0 left-0 w-full h-[8px] z-20"
        style={{
          background:
            "linear-gradient(90deg, #704214 0%, #B8860B 20%, #FFD700 40%, #FFFFFF 50%, #FFD700 60%, #DAA520 80%, #704214 100%)",
        }}
      />
      {/* Banner Image */}
      <img
        src={banner.background_image_url}
        alt="Banner"
        className="w-full h-[350px] md:h-[500px] object-cover"
      />

      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <p className="text-white text-xl md:text-3xl font-semibold uppercase tracking-widest mb-2">
          {banner.name}
        </p>

        <h1 className="text-white text-3xl md:text-5xl font-extrabold tracking-wide">
          {banner.paragraph}
        </h1>
      </div>

      {/* Bottom Golden Gradient Border */}
      <div
        className="absolute bottom-0 left-0 w-full h-[8px] z-20"
        style={{
          background:
            "linear-gradient(90deg, #704214 0%, #B8860B 20%, #FFD700 40%, #FFFFFF 50%, #FFD700 60%, #DAA520 80%, #704214 100%)",
        }}
      />
    </div>
  );
}
