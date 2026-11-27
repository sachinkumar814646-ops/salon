import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_BASE = "https://jumeirah.premierwebtechservices.com/backend";

export const MAIN_IMAGE_BASE = `${API_BASE}/storage/services/`;
export const GALLERY_IMAGE_BASE = `${API_BASE}/storage/services/gallery/`;

export const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

/* ---------- Helpers ---------- */

export const buildImageUrl = (base, file) => {
  if (!file) return null;

  if (/^https?:\/\//i.test(file)) return file;

  return `${base}${file.replace(/^\/+/, "")}`;
};

export const formatTime = (time) => {
  if (!time) return "-";

  const [h, m] = String(time).split(":");
  const hour = Number(h);

  return `${hour % 12 || 12}:${m || "00"} ${hour >= 12 ? "PM" : "AM"}`;
};

export const formatDuration = (minutes) => {
  const total = Number(minutes);

  if (!Number.isFinite(total) || total <= 0) return "-";

  const h = Math.floor(total / 60);
  const m = total % 60;

  return [h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ") || "-";
};

export const formatDateTime = (value) => {
  if (!value) return "-";

  const d = new Date(value);

  return isNaN(d.getTime()) ? value : d.toLocaleString("en-IN");
};

export const isActive = (v) => v === true || v === 1 || v === "1";

/* ---------- Sanitize HTML ---------- */

export const sanitizeHtml = (html) => {
  if (!html || typeof window === "undefined") return "";

  const doc = new DOMParser().parseFromString(html, "text/html");

  doc
    .querySelectorAll("script,style,iframe,object,embed,link,meta,form")
    .forEach((n) => n.remove());

  doc.body.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();

      if (
        name.startsWith("on") ||
        (["href", "src", "xlink:href", "action", "formaction"].includes(name) &&
          /^(javascript:|data:|vbscript:)/i.test(value))
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return doc.body.innerHTML;
};

/* ---------- Reusable Components ---------- */

const Field = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-sm text-gray-500 mb-1">{label}</p>

    <div className="font-medium text-gray-800 break-words">
      {children ?? "-"}
    </div>
  </div>
);

const Section = ({ title, children }) => (
  <section className="space-y-4">
    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">
      {title}
    </h3>

    {children}
  </section>
);

/* ---------- Main Service View ---------- */

const ServiceView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  /* ---------- Fetch Service Details ---------- */

  useEffect(() => {
    if (!id) {
      setError("Service ID not found");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");
        setDetail(null);
        setActiveImage(null);
        setBrokenImages({});

        const res = await fetch(
          `${API_BASE}/api/admin/services/${encodeURIComponent(id)}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          },
        );

        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.message || "Failed to load service details");
        }

        const serviceData = json.data ?? json;

        if (!serviceData || typeof serviceData !== "object") {
          throw new Error("Invalid service response");
        }

        setDetail(serviceData);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchService();

    return () => controller.abort();
  }, [id]);

  /* ---------- Images ---------- */

  const images = useMemo(() => {
    if (!detail) return [];

    const list = [];

    if (detail.main_image) {
      list.push({
        key: "main",
        url: buildImageUrl(MAIN_IMAGE_BASE, detail.main_image),
      });
    }

    (Array.isArray(detail.gallery) ? detail.gallery : []).forEach(
      (g, index) => {
        if (g.image) {
          list.push({
            key: `g-${g.id ?? index}`,
            url: buildImageUrl(GALLERY_IMAGE_BASE, g.image),
          });
        }
      },
    );

    return list;
  }, [detail]);

  useEffect(() => {
    setActiveImage(images[0]?.key || null);
  }, [images]);

  const currentImage =
    images.find((img) => img.key === activeImage) || images[0];

  /* ---------- Weekly Time Slots ---------- */

  const sortedSlots = useMemo(() => {
    const slots = Array.isArray(detail?.time_slots) ? detail.time_slots : [];

    return [...slots].sort(
      (a, b) =>
        DAYS.indexOf(a.day?.toLowerCase()) - DAYS.indexOf(b.day?.toLowerCase()),
    );
  }, [detail]);

  /* ---------- Description ---------- */

  const safeDescription = useMemo(
    () => sanitizeHtml(detail?.description),
    [detail?.description],
  );

  /* ---------- Other Details ---------- */

  const category = detail?.category?.name;
  const subcategory = detail?.subcategory?.name;

  const packageName = detail?.package?.name || detail?.package_name;

  /* ---------- Loading ---------- */

  if (loading) {
    return (
      <div className="w-full min-h-[400px] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-[#00CED1] rounded-full animate-spin" />

        <p className="text-gray-500 text-sm font-medium animate-pulse">
          Loading service details...
        </p>
      </div>
    );
  }

  /* ---------- Error ---------- */

  if (error) {
    return (
      <div className="w-full p-6 rounded-xl bg-red-50 border border-red-200 text-center">
        <p className="text-red-600 font-semibold">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="p-10 text-center text-gray-500">
        No service details found.
      </div>
    );
  }

  /* ---------- Main UI ---------- */

  return (
    <>
      {/* Header */}

      <div className="mb-6 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
              <path d="M20 12H9" />
            </svg>

            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
      </div>
      <div className="w-full bg-white rounded-xl border shadow-sm p-4 sm:p-6">
        {/* Header */}

        <div className="mb-6 border-b pb-4">
          <h2 className="text-xl font-bold text-gray-900">Service Details</h2>

          <p className="text-sm text-gray-500 mt-1">
            View complete service information
          </p>
        </div>

        <div className="space-y-8">
          {/* ---------- Images ---------- */}

          <Section title="Service Images">
            {images.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Main Image */}

                <div className="w-full h-64 sm:h-80 rounded-xl border bg-gray-50 overflow-hidden flex items-center justify-center">
                  {currentImage && !brokenImages[currentImage.key] ? (
                    <img
                      src={currentImage.url}
                      alt={detail.service_name || "Service"}
                      className="w-full h-full object-contain"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [currentImage.key]: true,
                        }))
                      }
                    />
                  ) : (
                    <span className="text-gray-400 text-sm">
                      Image not available
                    </span>
                  )}
                </div>

                {/* Gallery Thumbnails */}

                <div className="flex flex-wrap content-start gap-3">
                  {images.map((img) => (
                    <button
                      type="button"
                      key={img.key}
                      onClick={() => setActiveImage(img.key)}
                      className={`w-20 h-20 rounded-lg overflow-hidden border-2 bg-gray-50 ${
                        currentImage?.key === img.key
                          ? "border-[#00CED1]"
                          : "border-gray-200"
                      }`}
                    >
                      {!brokenImages[img.key] ? (
                        <img
                          src={img.url}
                          alt="Service gallery"
                          className="w-full h-full object-cover"
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [img.key]: true,
                            }))
                          }
                        />
                      ) : (
                        <span className="text-[10px] text-gray-400">N/A</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-48 rounded-xl border bg-gray-50 flex items-center justify-center text-gray-400">
                No service images available
              </div>
            )}
          </Section>

          {/* ---------- Basic Information ---------- */}

          <Section title="Basic Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              <Field label="Service Name">{detail.service_name}</Field>

              <Field label="Slug">{detail.slug}</Field>

              <Field label="Status">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                    isActive(detail.status)
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {isActive(detail.status) ? "Active" : "Inactive"}
                </span>
              </Field>

              <Field label="Category">{category}</Field>

              <Field label="Subcategory">{subcategory}</Field>

              <Field label="Package">{packageName}</Field>

              <Field label="Duration">{formatDuration(detail.duration)}</Field>

              <Field label="Price">
                {detail.price != null ? `₹${detail.price}` : "-"}
              </Field>

              <Field label="Location">
                <span className="capitalize">{detail.location}</span>
              </Field>

              <Field label="Availability">
                <span className="capitalize">{detail.availability}</span>
              </Field>
            </div>
          </Section>

          {/* ---------- Description ---------- */}

          {safeDescription && (
            <Section title="Description">
              <div
                className="text-sm text-gray-800 leading-relaxed max-h-72 overflow-y-auto pr-2
                [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-2 [&_h2]:mb-2
                [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1
                [&_p]:mb-2
                [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2
                [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2
                [&_li]:mb-1
                [&_a]:text-sky-600 [&_a]:underline"
                dangerouslySetInnerHTML={{
                  __html: safeDescription,
                }}
              />
            </Section>
          )}

          {/* ---------- Weekly Time Slots ---------- */}

          {sortedSlots.length > 0 && (
            <Section title="Weekly Time Slots">
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50">
                    <tr className="text-gray-500">
                      <th className="py-3 px-4 font-medium">Day</th>
                      <th className="py-3 px-4 font-medium">From</th>
                      <th className="py-3 px-4 font-medium">To</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedSlots.map((slot, index) => (
                      <tr
                        key={slot.id ?? index}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 capitalize font-medium">
                          {slot.day}
                        </td>

                        <td className="py-3 px-4">
                          {formatTime(slot.time_from)}
                        </td>

                        <td className="py-3 px-4">
                          {formatTime(slot.time_to)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* ---------- Specific Dates ---------- */}

          {Array.isArray(detail.specific_dates) &&
            detail.specific_dates.length > 0 && (
              <Section title="Specific Dates">
                <div className="space-y-2">
                  {detail.specific_dates.map((d, i) => (
                    <div
                      key={d.id ?? i}
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border p-3 text-sm"
                    >
                      <span className="font-medium">
                        {d.date || d.specific_date || String(d)}
                      </span>

                      {(d.time_from || d.time_to) && (
                        <span className="text-gray-600">
                          {formatTime(d.time_from)} - {formatTime(d.time_to)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

          {/* ---------- FAQs ---------- */}

          {Array.isArray(detail.faqs) && detail.faqs.length > 0 && (
            <Section title="FAQs">
              <div className="space-y-3">
                {detail.faqs.map((faq, index) => (
                  <details
                    key={faq.id ?? index}
                    className="group rounded-lg border bg-gray-50 px-4 py-3"
                  >
                    <summary className="cursor-pointer font-medium text-sm list-none flex items-center justify-between gap-3">
                      <span className="break-words">{faq.question}</span>

                      <span className="text-gray-400 text-lg group-open:rotate-45 transition-transform">
                        +
                      </span>
                    </summary>

                    <p className="mt-3 text-sm text-gray-700 whitespace-pre-wrap break-words border-t pt-3">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Section>
          )}
        </div>
      </div>
    </>
  );
};

export default ServiceView;
