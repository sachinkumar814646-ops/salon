import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import HeaderWithVideo from "../../layout/navbar/Header";

const API_BASE =
  "https://jumeirah.premierwebtechservices.com/backend/api/site/page";

const AboutUs = () => {
  const { slug } = useParams(); // get slug from URL
  const [page, setPage] = useState(null);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const res = await fetch(`${API_BASE}/${slug}`);
        const data = await res.json();
        if (data.success) {
          setPage(data.data);
        }
      } catch (err) {
        console.error("Failed to load page", err);
      }
    };

    if (slug) fetchPage();
  }, [slug]);

  return (
    <>
      {/* ================= TOP BANNER ================= */}
      <section className="relative h-[50vh] w-full overflow-hidden md:mt-16">
        <img
          src={
            page?.background_image
              ? `${page.background_image}`
              : "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9"
          }
          alt="About Us Banner"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-6">
          <h1
            className="text-4xl sm:text-6xl font-bold text-white"
            style={{ fontFamily: "var(--font-heading--family)" }}
          >
            About Us
          </h1>

          <p className="mt-4 text-lg sm:text-xl text-gray-200 max-w-2xl">
            Discover our passion for beauty, elegance, and self-care. We bring
            you premium products and exceptional experiences to help you look
            and feel your best.
          </p>
        </div>
      </section>

      {/* Header */}
      <HeaderWithVideo slug={slug} />

      {/* Page Content */}
      <div className="relative min-h-screen overflow-hidden font-[Poppins]">
        <div className="relative z-20 max-w-full mx-auto px-5 py-24 border">
          <div
            className="leading-8 space-y-5"
            style={{ fontFamily: "var(--font-heading--family)" }}
            dangerouslySetInnerHTML={{ __html: page?.content }}
          />
        </div>
      </div>
    </>
  );
};

export default AboutUs;
