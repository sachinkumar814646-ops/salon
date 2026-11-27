import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";

const API_URL =
  "https://jumeirah.premierwebtechservices.com/backend/api/site/search";

// ✅ IMAGE BASE PATHS
const SERVICE_IMAGE_BASE =
  "https://jumeirah.premierwebtechservices.com/backend/public/storage/salon_services/main/";

const PRODUCT_IMAGE_BASE =
  "https://jumeirah.premierwebtechservices.com/backend/storage/products/main/";

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ================= FETCH SEARCH =================
  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    const delay = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}?q=${query}`);
        const json = await res.json();

        if (json.success) {
          setResults(json.data || []);
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error("Search error", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delay);
  }, [query]);

  // ================= IMAGE PATH HANDLER =================
  const getImage = (item) => {
    if (!item.main_image) return null;

    // agar full URL already hai
    if (item.main_image.startsWith("http")) return item.main_image;

    // service vs product
    return item.type === "service"
      ? SERVICE_IMAGE_BASE + item.main_image
      : PRODUCT_IMAGE_BASE + item.main_image;
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-lg">
      <div className="h-screen flex flex-col max-w-5xl mx-auto px-4 py-5 overflow-hidden">
        {/* Header - Fixed */}
        <div className="shrink-0">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center justify-center w-11 h-11 rounded-full border border-[#00CED1]/30 bg-white/5 text-white hover:bg-[#00CED1] hover:text-white transition-all duration-300"
            >
              <ArrowLeft size={20} />
            </button>

            <h2
              className="text-lg sm:text-2xl tracking-[0.2em] text-white"
              style={{ fontFamily: "var(--font-heading--family)" }}
            >
              LAVIE <span className="text-[#00CED1]">JUMERIAH</span>
            </h2>

            <div className="w-11" />
          </div>

          <div className="flex items-center gap-4 mb-2 mt-2">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search services, products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                className="w-full py-3 pl-12 rounded-full bg-black text-white border border-[#00CED1] focus:outline-none focus:ring-2 focus:ring-[#00CED1]"
              />

              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#00CED1]"
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="shrink-0">
          {!query && (
            <p className="text-sm text-white">
              Start typing to search services or products
            </p>
          )}

          {loading && (
            <p className="text-center py-4 text-[#00CED1]">Searching...</p>
          )}

          {!loading && query && results.length === 0 && (
            <p className="text-center py-4 text-gray-400">
              No results found for{" "}
              <span className="text-[#00CED1]">{query}</span>
            </p>
          )}
        </div>

        {/* Results - Scrollable Only */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain mt-2 pr-2 space-y-3 custom-scrollbar">
          {results.map((item) => (
            <div
              key={item.id}
              onClick={() =>
                navigate(
                  item.type === "service"
                    ? `/${item.slug}`
                    : `/product/${item.slug}`,
                )
              }
              className="cursor-pointer flex items-center gap-4 rounded-xl px-2 border-[#00CED1]/40 hover:border-[#D4AF37] hover:shadow-[0_10px_30px_rgba(0,206,209,0.25)] transition-all duration-300"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
                {getImage(item) && (
                  <img
                    src={getImage(item)}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold uppercase text-white text-sm sm:text-base hover:text-[#D4AF37] transition-colors duration-300">
                  {item.title}
                </h3>
              </div>

              <span className="text-[#00CED1] text-xl flex-shrink-0">→</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
