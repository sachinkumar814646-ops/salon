// import { useEffect } from "react";

// const TawkToChat = () => {
//   useEffect(() => {
//     if (window.Tawk_API) return;

//     window.Tawk_API = window.Tawk_API || {};
//     window.Tawk_LoadStart = new Date();

//     const script = document.createElement("script");
//     script.async = true;
//     script.src = "https://embed.tawk.to/6974991f9602761980a88007/1jfnnc9a2"; // 👈 yahan apna URL
//     script.charset = "UTF-8";
//     script.setAttribute("crossorigin", "*");

//     document.body.appendChild(script);
//   }, []);

//   return null;
// };

// export default TawkToChat;

import React from "react";

const ContactWidget = () => {
  const whatsappNumber = "916239624181";
  const email = "kylaviejum@gmail.com";

  return (
    <div className="fixed bottom-6 right-5 z-[9999] flex flex-col gap-3">
      {/* WhatsApp */}
      <a
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-white shadow-lg shadow-green-500/30 hover:scale-110 transition-all duration-300"
      >
        <img
          src="/WhatsApp.svg"
          alt="WhatsApp"
          className="w-8 h-8 object-contain"
        />

        <span className="absolute right-14 whitespace-nowrap rounded-lg bg-[#00CED1] px-3 py-2 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
          Chat on WhatsApp
        </span>
      </a>

      {/* Gmail */}
      <a
        href={`mailto:${email}`}
        aria-label="Send Email"
        className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-white shadow-lg shadow-red-500/20 hover:scale-110 transition-all duration-300"
      >
        <img src="/gmail.svg" alt="Gmail" className="w-8 h-8 object-contain" />

        <span className="absolute right-14 whitespace-nowrap rounded-lg bg-[#00CED1] px-3 py-2 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
          Send Email
        </span>
      </a>
    </div>
  );
};

export default ContactWidget;
