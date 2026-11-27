import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

export default function LuxuryTestimonials() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch(
      "https://jumeirah.premierwebtechservices.com/backend/api/site/testimonials",
    )
      .then((res) => res.json())
      .then((data) => {
        console.log("Testimonials API Data 👉", data); // ✅ console print
        if (data.success) {
          setReviews(data.data);
        }
      })
      .catch((err) => console.error("API Error ❌", err));
  }, []);

  return (
    <div
      className="py-14 sm:py-20 px-4 sm:px-6"
      style={{
        backgroundImage: "url('/gallery/1000176032.jpg')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center top",
        fontFamily: "var(--font-heading--family)",
      }}
    >
      {/* Heading */}
      <div className="text-center mb-10 sm:mb-14 text-black">
        <p className="text-xs sm:text-sm tracking-[3px]">OUR CLIENTS</p>
        <h2 className="text-3xl sm:text-3xl md:text-4xl mt-2">LOVE LETTERS</h2>
      </div>

      {/* Two-tone Background */}
      <div className="relative mx-auto w-full">
        {/* Swiper Section */}
        <Swiper
          modules={[Navigation, Autoplay]}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          loop={true}
          slidesPerView={1}
          spaceBetween={20}
          className="relative py-10 sm:py-20 px-4 sm:px-10"
        >
          {reviews.map((item) => (
            <SwiperSlide key={item.id}>
              {/* Main Review Container */}
              <div
                className="relative z-10 text-center max-w-3xl mx-auto px-2 sm:px-4 rounded-2xl"
                style={{
                  border: "3px solid transparent",
                  borderRadius: "16px",
                  borderImage:
                    "linear-gradient(90deg, #704214 0%, #B8860B 20%, #FFD700 40%, #FFFFFF 50%, #FFD700 60%, #DAA520 80%, #704214 100%) 1",
                }}
              >
                <div className="rounded-[13px] px-2 sm:px-4">
                  {/* Stars */}
                  <div className="flex justify-center gap-1 mt-4 sm:mt-6">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <span key={i} className="text-[#d4af37] text-2xl">
                        ★
                      </span>
                    ))}
                  </div>

                  {/* Review Text */}
                  <div className="relative w-full max-w-[600px] mx-auto px-8 py-6">
                    <span
                      className="absolute top-0 -left-5 text-9xl font-serif leading-none"
                      style={{
                        background:
                          "linear-gradient(90deg, #704214 0%, #B8860B 20%, #FFD700 40%, #FFFFFF 50%, #FFD700 60%, #DAA520 80%, #704214 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      “
                    </span>

                    <p className="text-black text-base sm:text-xl leading-relaxed text-center py-8">
                      {item.comment}
                    </p>

                    <span
                      className="absolute bottom-0 -right-5 text-9xl font-serif leading-none"
                      style={{
                        background:
                          "linear-gradient(90deg, #704214 0%, #B8860B 20%, #FFD700 40%, #FFFFFF 50%, #FFD700 60%, #DAA520 80%, #704214 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      ”
                    </span>
                  </div>

                  {/* User Info */}
                  <div className="flex flex-col items-center pb-4">
                    <h3 className="text-base sm:text-lg capitalize font-semibold tracking-widest text-black">
                      {item.user?.name}
                    </h3>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}

//
