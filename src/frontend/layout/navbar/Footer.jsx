import React from "react";
import { Clock, MapPin, Phone, Mail } from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";

/* Menu Data */
const menuItems = [
  { label: "ABOUT", path: "/aboutus/about-us" },
  { label: "CONTACT", path: "/contactUs" },
];

export default function FooterPage() {
  return (
    <section className="relative w-full bg-[#263238] text-[#00CED1] px-5 overflow-hidden">
      {/* Top Wave (inline SVG - stretches full width on every screen) */}
      <svg
        className="absolute top-0 left-0 w-full h-24 md:h-32 z-0 pointer-events-none block"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Fill = colour of the page/section ABOVE the footer (white) */}
        <path
          fill="#fceddd"
          d="M0,0 H1440 V50 C1200,110 960,10 720,50 C480,90 240,110 0,50 Z"
        />
      </svg>

      {/* Footer Content */}
      <div className="relative z-10">
        {/* Top Section */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 text-center pt-36 pb-6">
          {/* Logo */}
          <div className="transition-transform hover:scale-105 duration-300 flex flex-col items-center text-center">
            <img
              src="/logo192.png"
              alt="Lavie Jumeirah Logo"
              className="w-28 h-auto object-contain"
            />
            <h3 className="text-lg font-bold tracking-[3px] text-[#00CED1] mt-2">
              LAVIEJUMERIAH
            </h3>
          </div>

          {/* Location */}
          <div className="transition-transform hover:scale-105 duration-300">
            <h2 className="text-2xl font-semibold mb-4 text-[#00CED1] flex items-center justify-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#00CED1]  text-[#00CED1] flex items-center justify-center">
                <MapPin size={21} strokeWidth={2} className="text-white" />
              </span>
              Our Location
            </h2>
            <div className="text-center">
              <p className="font-semibold mt-2 mb-0">India Office</p>
              <p className="mb-0">Lavie Jumeirah PPR Market,</p>
              <p className="mb-0">Shop No. A1 Mithapur Road,</p>
              <p>Jalandhar, Punjab</p>
            </div>
          </div>

          {/* Contact */}
          <div className="transition-transform hover:scale-105 duration-300">
            <h2 className="text-2xl font-semibold mb-4 text-[#00CED1] flex items-center justify-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#00CED1] flex items-center justify-center text-[#00CED1]">
                <Phone size={21} className="text-white" />
              </span>
              Get in Touch
            </h2>

            <div className="text-center space-y-2">
              <p className="flex items-center justify-center gap-2 mb-0">
                <Phone size={17} className="text-[#00CED1]" />
                <a
                  href="tel:+916239624181"
                  className="!text-[#00CED1] hover:!text-[#00CED1] no-underline"
                >
                  +91 6239624181
                </a>
              </p>

              <p className="flex items-center justify-center gap-2">
                <Mail size={17} className="text-[#00CED1]" />
                <a
                  href="mailto:ky@laviejumeirah.com"
                  className="!text-[#00CED1] hover:!text-[#00CED1] no-underline dec"
                >
                  ky@laviejumeirah.com
                </a>
              </p>
            </div>

            {/* Social Media */}
            <div className="flex items-center justify-center gap-5 mt-2">
              <a
                href="https://www.facebook.com/people/La-Vie-Jumeirah-Maison-de-Beaut%C3%A9-by-KY/61584077280090/?rdid=m7grFEeEiTAfMcEb&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1AftmmtQw4%2F"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full bg-[#00CED1] flex items-center justify-center hover:bg-blue-500 transition-all duration-300"
              >
                <FaFacebookF className="text-white" size={19} />
              </a>

              <a
                href="https://www.instagram.com/laviejumeirah/?igsh=eno5Y2o1ajY2NWZq"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full bg-[#00CED1] flex items-center justify-center hover:bg-pink-500 transition-all duration-300"
              >
                <FaInstagram className="text-white" size={19} />
              </a>
            </div>
          </div>

          {/* Working Hours */}
          <div className="transition-transform hover:scale-105 duration-300">
            <h2 className="text-2xl font-semibold mb-4 text-[#00CED1] flex items-center justify-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#00CED1] flex items-center justify-center text-[#00CED1]">
                <Clock size={21} className="text-white" />
              </span>
              Working Hours
            </h2>

            <div className="text-center space-y-2">
              <p className="mb-0">
                <span className="font-semibold text-[#00CED1]">Regular:</span>{" "}
                9:00 AM – 9:00 PM
              </p>
              <p className="mb-0">
                <span className="font-semibold text-[#00CED1]">Winter:</span>{" "}
                10:00 AM – 8:00 PM
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-white max-w-full mx-auto my-4" />

        {/* Menu */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm tracking-widest mb-2 px-4">
          {menuItems.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="text-[#00CED1] hover:text-[#00CED1] no-underline hover:no-underline transition-colors duration-300 ease-in-out"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Footer Bottom */}
        <div className="text-center text-sm pb-4">
          <p className="mb-0">
            Copyright 2025 Powered By KY. All rights reserved.
          </p>
          <p className="text-gray-400 mb-0">
            Designed &amp; Developed by{" "}
            <a
              href="https://wa.me/919779770059"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#00CED1] hover:text-[#008B8B] transition-colors duration-300"
            >
              Premier Webtech
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
