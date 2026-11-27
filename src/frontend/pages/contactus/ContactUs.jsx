import React, { useEffect, useState } from "react";
import { MapPin, Phone, Mail, Timer, Send } from "lucide-react";

const API_URL =
  "https://jumeirah.premierwebtechservices.com/backend/api/site/contact";
const API_BASE =
  "https://jumeirah.premierwebtechservices.com/backend/api/site/page";

const slug = "contact-us";

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({});
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const form = new FormData();
      form.append("name", formData.name);
      form.append("email", formData.email);
      form.append("message", formData.message);

      const res = await fetch(API_URL, {
        method: "POST",
        body: form,
      });

      const data = await res.json();

      if (data.status === false) {
        setErrors(data.errors || {});
      } else {
        setSuccess("Your message has been sent successfully!");
        setFormData({ name: "", email: "", message: "" });
        setErrors({});

        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      console.error("Contact API Error", err);
      setErrors({
        general: "Something went wrong. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  const contactDetails = [
    {
      icon: MapPin,
      title: "OUR LOCATION",
      description:
        "Lavie Jumeirah PPR Market, Shop No. A1, Mithapur Road, Jalandhar, Punjab",
    },
    {
      icon: Phone,
      title: "PHONE NUMBER",
      description: "+91 6239624181",
      link: "tel:+916239624181",
    },
    {
      icon: Timer,
      title: "WORKING HOURS",
      description: "Regular: 9:00 AM – 9:00 PM",
      extra: "Winter: 10:00 AM – 8:00 PM",
    },
    {
      icon: Mail,
      title: "EMAIL ADDRESS",
      description: "ky@laviejumeirah.com",
      link: "mailto:ky@laviejumeirah.com",
    },
  ];

  return (
    <>
      {/* CONTACT BANNER */}
      <section className="relative h-[40vh] min-h-[280px] w-full overflow-hidden md:mt-16 bg-[#fceddd]">
        <img
          src={
            page?.background_image
              ? `${page.background_image}`
              : "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9"
          }
          alt="Contact Lavie Jumeirah"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          {/* SECTION HEADING */}
          <div className="mb-12 text-center">
            <p className="mb-2 text-sm font-bold tracking-[4px] text-[#00CED1]">
              WE ARE HERE FOR YOU
            </p>

            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Let's Start a Conversation
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-white">
              Have questions about our services or products? Get in touch with
              us through any of the following channels or send us a message.
            </p>
          </div>
        </div>
      </section>

      <section
        className="px-4 py-16 md:px-8 bg-[#fceddd]"
        style={{ fontFamily: "var(--font-heading--family)" }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid items-start gap-10 md:grid-cols-2">
            {/* LEFT CONTACT INFORMATION */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-1">
              {contactDetails.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={index}
                    className="group flex items-center gap-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,206,209,0.18)]"
                  >
                    {/* LEFT ICON */}
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#00CED1]/10 transition-all duration-300 group-hover:bg-[#00CED1]">
                      <Icon
                        size={30}
                        className="text-[#00CED1] transition-colors group-hover:text-white"
                      />
                    </div>

                    {/* RIGHT CONTENT */}
                    <div className="min-w-0 flex-1 text-left">
                      <h3 className="text-sm font-bold tracking-widest text-gray-900">
                        {item.title}
                      </h3>

                      {item.link ? (
                        <a
                          href={item.link}
                          className="mt-2 block break-words text-sm leading-6 text-gray-600 transition-colors hover:text-[#00CED1]"
                        >
                          {item.description}
                        </a>
                      ) : (
                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {item.description}
                        </p>
                      )}

                      {item.extra && (
                        <p className="mt-1 text-sm text-gray-600">
                          {item.extra}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RIGHT CONTACT FORM */}
            <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-10">
              <div className="mb-7">
                <p className="mb-2 text-sm font-bold tracking-[3px] text-[#00CED1]">
                  SEND US A MESSAGE
                </p>

                <h2 className="text-3xl font-bold text-gray-900">
                  Get In Touch
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  Fill out the form below and we'll get back to you as soon as
                  possible.
                </p>
              </div>

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Your Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#00CED1] focus:bg-white focus:ring-2 focus:ring-[#00CED1]/20"
                  />

                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#00CED1] focus:bg-white focus:ring-2 focus:ring-[#00CED1]/20"
                  />

                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Your Message
                  </label>

                  <textarea
                    name="message"
                    placeholder="Write your message here..."
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#00CED1] focus:bg-white focus:ring-2 focus:ring-[#00CED1]/20"
                  />

                  {errors.message && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.message}
                    </p>
                  )}
                </div>

                {errors.general && (
                  <p className="text-center text-sm text-red-600">
                    {errors.general}
                  </p>
                )}

                {success && (
                  <p className="rounded-lg bg-green-50 p-3 text-center text-sm text-green-700">
                    {success}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#00CED1] px-6 py-3.5 font-semibold text-black transition-all duration-300 hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={18} />
                  {loading ? "SENDING..." : "SEND MESSAGE"}
                </button>
              </form>
            </div>
          </div>

          {/* GOOGLE MAP */}
          <div className="mt-16">
            <div className="mb-7 text-center">
              <p className="mb-2 text-sm font-bold tracking-[3px] text-[#00CED1]">
                FIND US HERE
              </p>

              <h2 className="text-3xl font-bold text-gray-900">
                Visit Our Store
              </h2>

              <p className="mt-3 text-gray-600">
                We look forward to welcoming you at Lavie Jumeirah.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-lg">
              <iframe
                title="Lavie Jumeirah Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d301.33439033910224!2d75.58094131633415!3d31.297955584097103!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391a5b677d859e7d%3A0xe762b1a0246d26c2!2sLA%20VIE%20JUMEIRAH!5e0!3m2!1sen!2sin!4v1768633042380!5m2!1sen!2sin"
                className="h-[350px] w-full border-0 sm:h-[450px]"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
