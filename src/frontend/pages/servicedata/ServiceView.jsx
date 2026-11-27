import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";

const API_BASE = "https://jumeirah.premierwebtechservices.com/backend";
const GALLERY_BASE = `${API_BASE}/storage/salon_services/gallery/`;

/* ================= FORMAT HELPERS ================= */

function humanize(val) {
  if (!val) return "";
  const s = String(val).replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatDuration(mins) {
  const m = parseInt(mins, 10);
  if (!m || m <= 0) return null;
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h && r) return `${h} hr ${r} min`;
  if (h) return `${h} hr`;
  return `${r} min`;
}

function formatPrice(price) {
  const n = Number(price);
  if (!n || n <= 0) return "Price on request";
  return `₹${n.toLocaleString("en-IN")}`;
}

function formatLocation(loc) {
  if (!loc) return null;
  const map = { onsite: "At our salon", offsite: "At your place" };
  return map[String(loc).toLowerCase()] || humanize(loc);
}

function formatAvailability(val) {
  if (!val) return null;
  const map = {
    specific_date: "On selected dates",
    everyday: "Every day",
    daily: "Every day",
  };
  return map[String(val).toLowerCase()] || humanize(val);
}

function parseDate(str) {
  if (!str) return null;
  const d = new Date(`${String(str).slice(0, 10)}T00:00:00`);
  return isNaN(d) ? null : d;
}

function formatDate(str) {
  const d = parseDate(str);
  if (!d) return str || "";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(str) {
  if (!str) return "";
  const [h, m] = String(str).split(":");
  const hour = parseInt(h, 10);
  if (isNaN(hour)) return str;
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12}:${m || "00"} ${suffix}`;
}

function isUpcoming(str) {
  const d = parseDate(str);
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d >= today;
}

function hasHtmlText(html) {
  return !!html && html.replace(/<[^>]*>/g, "").trim().length > 0;
}

function buildImages(service) {
  if (!service) return [];
  const urls = [];
  if (service.main_image) urls.push(service.main_image);
  (service.gallery || []).forEach((g) => {
    if (g?.image) urls.push(`${GALLERY_BASE}${g.image}`);
  });
  return [...new Set(urls)];
}

/* ================= PAGE ================= */

export default function ServiceView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [previewIndex, setPreviewIndex] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [selectedDateId, setSelectedDateId] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/api/servicesite/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        setService(data?.data || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  // Lightbox keyboard controls
  useEffect(() => {
    if (previewIndex === null) return;
    const total = buildImages(service).length;
    const onKey = (e) => {
      if (e.key === "Escape") setPreviewIndex(null);
      if (e.key === "ArrowRight") setPreviewIndex((p) => (p + 1) % total);
      if (e.key === "ArrowLeft")
        setPreviewIndex((p) => (p - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewIndex, service]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-lg font-medium text-gray-600">
        Loading service...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-gray-700">
        <p className="text-lg">We couldn't find this service.</p>
        <button
          onClick={() => navigate(-1)}
          className="text-[#0b7f82] underline underline-offset-4"
        >
          Go back
        </button>
      </div>
    );
  }

  /* ---------- derived data ---------- */
  const images = buildImages(service);
  const duration = formatDuration(service.duration);
  const location_ = formatLocation(service.location);
  const availability = formatAvailability(service.availability);
  const priceText = formatPrice(service.price);
  const hasPrice = priceText !== "Price on request";

  const upcomingDates = (service.specific_dates || [])
    .filter((d) => isUpcoming(d.specific_date))
    .sort((a, b) => parseDate(a.specific_date) - parseDate(b.specific_date));
  const hadDates = (service.specific_dates || []).length > 0;
  const timeSlots = service.time_slots || [];
  const showSchedule =
    upcomingDates.length > 0 || timeSlots.length > 0 || hadDates;

  const selectedDate =
    upcomingDates.find((d) => d.id === selectedDateId) || upcomingDates[0];

  const ratings = (service.ratings || []).map(Number).filter((n) => n > 0);
  const avgRating = ratings.length
    ? ratings.reduce((a, b) => a + b, 0) / ratings.length
    : null;

  const unavailabilities = service.unavailabilities || [];
  const faqs = service.faqs || [];

  const categoryLabel = [service.category?.name, service.subcategory?.name]
    .filter(Boolean)
    .join(" · ");

  /* ---------- booking ---------- */
  const handleBook = () => {
    localStorage.setItem(
      "booking_data",
      JSON.stringify({
        category: {
          id: service.category?.id,
          name: service.category?.name,
        },
        subcategory: {
          id: service.subcategory?.id,
          name: service.subcategory?.name,
        },
        service: {
          id: service.id,
          name: service.service_name || service.name,
        },
      }),
    );
    navigate("/appointment", { state: { from: location.pathname } });
  };

  return (
    <div
      className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-28 md:pb-16 md:mt-20 text-gray-800"
      style={{
        fontFamily: "var(--font-body--family, Inter, system-ui, sans-serif)",
      }}
    >
      {/* ================= BREADCRUMB ================= */}
      <nav className="mb-6 text-sm text-gray-500 flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="text-[#0b7f82] hover:text-black underline underline-offset-4"
        >
          ← Back
        </button>
        {categoryLabel && (
          <>
            <span aria-hidden="true">/</span>
            <span>{categoryLabel}</span>
          </>
        )}
      </nav>

      {/* ================= HERO ================= */}
      <div className="grid md:grid-cols-[1.15fr_1fr] gap-8 lg:gap-12 items-start">
        {/* ---- Gallery ---- */}
        <div>
          {images.length > 0 ? (
            <>
              <button
                onClick={() => setPreviewIndex(activeImage)}
                className="block w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-gray-200"
                aria-label="Open image preview"
              >
                <img
                  src={images[activeImage]}
                  alt={service.name}
                  className="w-full h-full object-contain"
                />
              </button>

              {images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      onClick={() => setActiveImage(i)}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition ${
                        i === activeImage
                          ? "border-[#00CED1]"
                          : "border-transparent hover:border-gray-300"
                      }`}
                      aria-label={`Show image ${i + 1}`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="aspect-[4/3] rounded-2xl bg-black flex items-center justify-center text-[#00CED1] text-xl">
              {service.name}
            </div>
          )}
        </div>

        {/* ---- Summary + booking card (sticky on desktop) ---- */}
        <div className="md:sticky md:top-28">
          {categoryLabel && (
            <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-[#e3f7f7] text-[#0b5c5c]">
              {categoryLabel}
            </span>
          )}

          <h1
            className="text-3xl md:text-4xl font-semibold mt-3 mb-2 text-black"
            style={{ fontFamily: "var(--font-heading--family)" }}
          >
            {service.name}
          </h1>

          <p className="text-sm text-gray-500 mb-5">
            {avgRating ? (
              <>
                <span className="text-yellow-500">★</span>{" "}
                {avgRating.toFixed(1)} ({ratings.length}{" "}
                {ratings.length === 1 ? "review" : "reviews"})
              </>
            ) : (
              "No reviews yet"
            )}
          </p>

          <div className="flex flex-wrap gap-2 mb-6">
            {duration && <Chip>{duration}</Chip>}
            {location_ && <Chip>{location_}</Chip>}
            {service.package_name && <Chip>{service.package_name}</Chip>}
            {availability && <Chip>{availability}</Chip>}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-gray-500">Price</span>
              <span
                className={`font-semibold text-black ${
                  hasPrice ? "text-2xl" : "text-lg"
                }`}
              >
                {priceText}
              </span>
            </div>

            <button
              onClick={handleBook}
              className="hidden md:block mt-4 w-full rounded-full bg-black text-[#4fd1d1] font-medium py-3 hover:bg-[#00CED1] hover:text-black transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00CED1] focus-visible:ring-offset-2"
            >
              Book appointment
            </button>
          </div>
        </div>
      </div>

      {/* ================= ABOUT ================= */}
      {hasHtmlText(service.description) && (
        <Section title="About this service">
          <div
            className="prose max-w-full text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: service.description }}
          />
        </Section>
      )}

      {/* ================= DATE + TIME ================= */}
      {showSchedule && (
        <Section title="Choose date and time">
          {upcomingDates.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-3">
                {upcomingDates.map((d) => {
                  const active = selectedDate?.id === d.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDateId(d.id)}
                      className={`rounded-xl border px-4 py-3 text-left transition ${
                        active
                          ? "bg-black text-[#4fd1d1] border-black"
                          : "bg-white border-gray-200 hover:border-[#00CED1]"
                      }`}
                    >
                      <span className="block text-sm font-medium">
                        {formatDate(d.specific_date)}
                      </span>
                      <span
                        className={`block text-xs mt-0.5 ${
                          active ? "text-[#9fe8e8]" : "text-gray-500"
                        }`}
                      >
                        {formatTime(d.time_from)} – {formatTime(d.time_to)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : hadDates ? (
            <p className="text-gray-600">
              There are no upcoming dates right now. Contact us to arrange a
              time.
            </p>
          ) : null}

          {timeSlots.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {timeSlots.map((slot, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[#00CED1] px-4 py-2 text-sm text-[#0b5c5c]"
                >
                  {typeof slot === "string" ? (
                    slot
                  ) : (
                    <span className="flex flex-col">
                      <span className="font-semibold capitalize">
                        {slot?.day}
                      </span>
                      <span className="text-xs">
                        {formatTime(slot?.time_from)} –{" "}
                        {formatTime(slot?.time_to)}
                      </span>
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
        </Section>
      )}

      {/* ================= NOT AVAILABLE ================= */}
      {unavailabilities.length > 0 && (
        <Section title="Not available">
          <ul className="list-disc ml-6 space-y-1 text-gray-700">
            {unavailabilities.map((u, i) => (
              <li key={i}>{typeof u === "string" ? u : JSON.stringify(u)}</li>
            ))}
          </ul>
        </Section>
      )}

      {/* ================= REVIEWS ================= */}
      {ratings.length > 0 && (
        <Section title="Reviews">
          <div className="flex items-center gap-3">
            <span className="text-3xl font-semibold text-black">
              {avgRating.toFixed(1)}
            </span>
            <div>
              <div className="text-yellow-500 text-lg leading-none">
                {"★".repeat(Math.round(avgRating))}
                {"☆".repeat(5 - Math.round(avgRating))}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Based on {ratings.length}{" "}
                {ratings.length === 1 ? "rating" : "ratings"}
              </p>
            </div>
          </div>
        </Section>
      )}

      {/* ================= FAQ ================= */}
      {faqs.length > 0 && (
        <Section title="FAQs">
          <div className="space-y-3 max-w-full">
            {faqs.map((faq, index) => {
              const open = openFaq === index;
              return (
                <div
                  key={faq.id ?? index}
                  className="border border-gray-200 rounded-xl overflow-hidden bg-white"
                >
                  <button
                    onClick={() => setOpenFaq(open ? null : index)}
                    aria-expanded={open}
                    className="w-full flex justify-between items-center gap-4 p-4 text-left font-medium hover:bg-[#f2fcfc]"
                  >
                    <span>{faq.question}</span>
                    <span aria-hidden="true" className="text-[#0b7f82] text-xl">
                      {open ? "−" : "+"}
                    </span>
                  </button>
                  {open && (
                    <div className="px-4 pb-4 text-gray-700 leading-relaxed">
                      {faq.answer || "We'll share more details when you book."}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {/* ================= LIGHTBOX ================= */}
      {previewIndex !== null && images[previewIndex] && (
        <div
          className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center px-4"
          onClick={() => setPreviewIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-5xl w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewIndex(null)}
              className="absolute -top-10 right-0 text-white text-3xl"
              aria-label="Close preview"
            >
              ✕
            </button>

            {images.length > 1 && (
              <button
                onClick={() =>
                  setPreviewIndex(
                    (p) => (p - 1 + images.length) % images.length,
                  )
                }
                className="absolute left-2 md:-left-14 text-white text-4xl px-3"
                aria-label="Previous image"
              >
                ‹
              </button>
            )}

            <img
              src={images[previewIndex]}
              alt="Preview"
              className="max-h-[80vh] w-full object-contain rounded-xl"
            />

            {images.length > 1 && (
              <button
                onClick={() => setPreviewIndex((p) => (p + 1) % images.length)}
                className="absolute right-2 md:-right-14 text-white text-4xl px-3"
                aria-label="Next image"
              >
                ›
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================= MOBILE BOOKING BAR ================= */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-4">
        <div className="min-w-0">
          <p className="text-xs text-gray-500">{duration || "Service"}</p>
          <p className="font-semibold text-black truncate">{priceText}</p>
        </div>
        <button
          onClick={handleBook}
          className="ml-auto rounded-full bg-black text-[#4fd1d1] font-medium px-6 py-3"
        >
          Book appointment
        </button>
      </div>
    </div>
  );
}

/* ================= REUSABLE COMPONENTS ================= */

function Chip({ children }) {
  return (
    <span className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700">
      {children}
    </span>
  );
}

function Section({ title, children }) {
  return (
    <section className="mt-12">
      <h2
        className="text-2xl font-semibold mb-4 text-black"
        style={{ fontFamily: "var(--font-heading--family)" }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
