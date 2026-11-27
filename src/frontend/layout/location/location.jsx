import React from "react";
import { Link } from "react-router-dom";

const locations = [
  {
    image: "/gallery/lov4.jpeg",
    title: "India Office",
    address:
      "Lavie Jumeirah PPR Market, Shop No. A1, Mithapur Road, Jalandhar, Punjab",
    address_two: "Mithapur Road, Jalandhar, Punjab",
    learnMore: "/contactUs",
    bookNow: "/appointment",
  },
  {
    image: "/gallery/coming.avif",
    title: "Another Office",
    address: "Coming Soon ",
    learnMore: "/contactUs",
    bookNow: "/appointment",
  },
];

export default function LocationsSection() {
  return (
    <section
      className="w-full py-16 px-4 sm:px-6 overflow-hidden"
      style={{
        backgroundImage: "url('/gallery/1000176032.jpg')",
        backgroundRepeat: "repeat-y",
        backgroundSize: "contain",
        backgroundPosition: "center top",
        fontFamily: "var(--font-heading--family)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-5 mb-4">
            <span className="w-16 sm:w-24 h-[2px] bg-[#00CED1]"></span>
            <span className="text-3xl text-[#00CED1]">⌖</span>
            <span className="w-16 sm:w-24 h-[2px] bg-[#00CED1]"></span>
          </div>

          <h2 className="text-4xl sm:text-5xl font-bold text-[#092653]">
            Our <span className="text-[#00CED1]">Locations</span>
          </h2>

          <p className="text-gray-600 mt-4 text-base sm:text-lg">
            Visit us at our offices or stay connected with us online.
          </p>

          <div className="w-32 h-1 rounded-full bg-gradient-to-r from-[#00CED1] to-[#00A6A6] mx-auto mt-5"></div>
        </div>

        {/* Locations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 px-5">
          {locations.map((item, index) => (
            <div
              key={index}
              className="
        flex flex-col
        bg-white rounded-xl
        border border-[#00CED1]/20
        shadow-[0_12px_35px_rgba(0,206,209,0.12)]
        p-4 sm:p-4
        transition-all duration-500
        hover:shadow-[0_18px_45px_rgba(0,206,209,0.25)]
        hover:-translate-y-1
      "
            >
              {/* IMAGE */}
              <div className="relative mb-6">
                <div className="absolute -inset-2 bg-gradient-to-br from-[#00CED1] to-[#00A6A6] rounded-[28px] -rotate-2 opacity-90"></div>

                <div className="relative overflow-hidden rounded-[24px] shadow-xl border-4 border-white">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="
              w-full h-[240px] sm:h-[280px]
              object-cover
              transition-transform duration-700 ease-in-out
              hover:scale-110
            "
                  />
                </div>
              </div>

              {/* CONTENT */}
              <div className="relative flex flex-col gap-2 text-center items-center">
                {/* Location Icon + Title */}
                <div className="flex items-center gap-4">
                  <div
                    className="
              w-14 h-14 shrink-0 rounded-full
              bg-[#00CED1] text-white
              flex items-center justify-center
              shadow-lg shadow-[#00CED1]/30
            "
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="30"
                      height="30"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold text-[#092653]">
                    {item.title}
                  </h3>
                </div>

                {/* Divider */}
                <div className="w-24 h-1 rounded-full bg-gradient-to-r from-[#00CED1] to-[#00A6A6]"></div>

                {/* Address */}
                <p className="text-base sm:text-lg text-[#253B62] leading-8">
                  {item.address}
                </p>

                {/* Buttons */}
                <div className="flex flex-wrap gap-4 mt-2 justify-center">
                  <Link
                    to={item.learnMore || "#"}
                    className="
              inline-flex items-center gap-3
              px-10 py-3.5 rounded-full
              bg-[#00CED1] text-white
              font-semibold text-sm sm:text-base
              shadow-lg shadow-[#00CED1]/30
              hover:bg-[#009FA3]
              hover:-translate-y-1
              transition-all duration-300
              no-underline hover:no-underline
            "
                  >
                    Learn More
                    <span className="text-xl">→</span>
                  </Link>

                  <Link
                    to={item.bookNow || "#"}
                    className="
              inline-flex items-center gap-3
              px-6 py-3.5 rounded-full
              border-2 border-[#00CED1]
              text-[#009FA3]
              font-semibold text-sm sm:text-base
              hover:bg-[#00CED1]
              hover:text-white
              hover:-translate-y-1
              transition-all duration-300
              no-underline hover:no-underline
            "
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 11h18" />
                    </svg>
                    Book Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
