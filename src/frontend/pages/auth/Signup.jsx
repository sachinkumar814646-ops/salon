"use client";

import { useState } from "react";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import ToggleButton from "../../components/common/ToggleButton";
import { useUserAuth } from "../../context/UserAuthContext";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

const initialHealthData = {
  has_allergy: false,
  allergy_remarks: "",
  has_sensitivity: false,
  sensitivity_remarks: "",
  has_medical_condition: false,
  medical_condition_remarks: "",
};

// Escape text before putting it inside Swal's html option
const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const showErrorToast = (messages) => {
  Swal.fire({
    icon: "error",
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
    confirmButtonColor: "#00CED1",
    html: `
      <div style="text-align:left;line-height:1.5;">
        ${messages
          .map(
            (err) =>
              `<div style="background:#fff;padding:8px 12px;border-radius:6px;margin-top:4px;box-shadow:0 4px 6px rgba(0,0,0,0.1);">${escapeHtml(err)}</div>`,
          )
          .join("")}
      </div>
    `,
    customClass: {
      popup: "shadow-lg border border-gray-200 rounded-xl",
    },
  });
};

export default function SignupForm() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState(initialHealthData);
  const location = useLocation();

  const from = location.state?.from || "/";

  // Toggle handler: turning a toggle off also clears its remarks
  const handleToggle = (flagKey, remarksKey, value) => {
    setFormData((prev) => ({
      ...prev,
      [flagKey]: !!value,
      ...(value ? {} : { [remarksKey]: "" }),
    }));
    if (!value) {
      setErrors((prev) => ({ ...prev, [remarksKey]: undefined }));
    }
  };

  const handleRemarks = (remarksKey, value) => {
    setFormData((prev) => ({ ...prev, [remarksKey]: value }));
    setErrors((prev) => ({ ...prev, [remarksKey]: undefined }));
  };

  // Image selection
  const applyImage = (file) => {
    if (!file) return false;

    if (file.size > MAX_IMAGE_SIZE) {
      Swal.fire({
        icon: "error",
        title: "File too large",
        text: "Image size must not exceed 2 MB",
        confirmButtonColor: "#00CED1",
      });
      return false;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    return true;
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!applyImage(file)) {
      e.target.value = "";
    }
  };

  const handleImageDrop = (e) => {
    e.preventDefault();
    applyImage(e.dataTransfer.files[0]);
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!email.includes("@")) {
      newErrors.email = "Enter a valid email";
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      newErrors.phone = "Phone must be 10 digits";
    }

    if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (formData.has_allergy && !formData.allergy_remarks.trim()) {
      newErrors.allergy_remarks = "Please enter allergy details";
    }

    if (formData.has_sensitivity && !formData.sensitivity_remarks.trim()) {
      newErrors.sensitivity_remarks = "Please enter sensitivity details";
    }

    if (
      formData.has_medical_condition &&
      !formData.medical_condition_remarks.trim()
    ) {
      newErrors.medical_condition_remarks =
        "Please enter medical condition details";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showErrorToast(Object.values(newErrors));
      return;
    }

    setLoading(true);

    const requestData = new FormData();

    requestData.append("name", name.trim());
    requestData.append("email", email.trim());
    requestData.append("phone", phone);
    requestData.append("country_code", countryCode);
    requestData.append("password", password);

    // Health details (1 or 0 flags + remarks)
    requestData.append("has_allergy", formData.has_allergy ? 1 : 0);
    requestData.append(
      "allergy_remarks",
      formData.has_allergy ? formData.allergy_remarks.trim() : "",
    );

    requestData.append("has_sensitivity", formData.has_sensitivity ? 1 : 0);
    requestData.append(
      "sensitivity_remarks",
      formData.has_sensitivity ? formData.sensitivity_remarks.trim() : "",
    );

    requestData.append(
      "has_medical_condition",
      formData.has_medical_condition ? 1 : 0,
    );
    requestData.append(
      "medical_condition_remarks",
      formData.has_medical_condition
        ? formData.medical_condition_remarks.trim()
        : "",
    );

    if (image) {
      requestData.append("avatar", image);
    }

    try {
      const res = await fetch(
        "https://jumeirah.premierwebtechservices.com/backend/api/register",
        {
          method: "POST",
          headers: { Accept: "application/json" },
          body: requestData,
        },
      );

      const data = await res.json();

      if (!res.ok || !data.status) {
        if (data.errors) {
          setErrors(data.errors);
          showErrorToast(Object.values(data.errors).flat());
        } else {
          Swal.fire({
            icon: "error",
            title: "Signup Failed",
            text: data.message || "Something went wrong",
            confirmButtonColor: "#00CED1",
          });
        }
        return;
      }

      // Success
      await Swal.fire({
        icon: "success",
        title: "Signup Successful!",
        text: data.message || "You can now login to your account",
        confirmButtonColor: "#00CED1",
      });

      // Reset form
      setName("");
      setEmail("");
      setPhone("");
      setCountryCode("+91");
      setPassword("");
      setConfirmPassword("");
      setImage(null);
      setImagePreview(null);
      setErrors({});
      setFormData(initialHealthData);
      if (from === location.state?.from) {
        navigate("/appointment", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err) {
      console.error("Signup error:", err);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "Something went wrong!",
        confirmButtonColor: "#00CED1",
      });
    } finally {
      setLoading(false);
    }
  };

  // Server errors may arrive as arrays (Laravel) - show the first message
  const getError = (key) => {
    const err = errors[key];
    if (!err) return null;
    return Array.isArray(err) ? err[0] : err;
  };

  const inputBorder = (key) =>
    getError(key) ? "border-red-500" : "border-[#00CED1]";

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-8 sm:py-10">
      {/* Main Wrapper */}
      <div className="w-full max-w-2xl">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 mb-5 text-gray-700 hover:text-[#00CED1] transition-all duration-300"
        >
          <ArrowLeft size={22} />
          <span className="text-sm font-semibold">Back to Home</span>
        </button>

        {/* Signup Card */}
        <div
          className="w-full p-6 sm:p-10 lg:p-12 rounded-2xl bg-white shadow-[0_25px_50px_rgba(0,206,209,0.4)] hover:shadow-[0_35px_60px_rgba(0,206,209,0.5)] transition-shadow duration-300"
          style={{ fontFamily: "var(--font-heading--family)" }}
        >
          {/* Heading */}
          <h2 className="text-center mb-8">
            <span className="text-4xl font-bold bg-gradient-to-r from-[#00CED1] via-[#40BFC1] to-gray-800 text-transparent bg-clip-text">
              Welcome!
            </span>

            <br />

            <span className="text-2xl font-medium text-gray-800">
              Create Your Account
            </span>
          </h2>

          {/* Signup Form */}
          <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmit}>
            {/* Name */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Name<span className="text-red-600">*</span>
              </label>

              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`border rounded-lg px-3 py-3 w-full placeholder:text-gray-500 outline-none shadow-sm focus:shadow-md transition ${inputBorder("name")}`}
              />

              {getError("name") && (
                <p className="text-red-500 text-xs mt-1">{getError("name")}</p>
              )}
            </div>

            {/* Email */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Email<span className="text-red-600">*</span>
              </label>

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`border rounded-lg px-3 py-3 w-full placeholder:text-gray-500 outline-none shadow-sm focus:shadow-md transition ${inputBorder("email")}`}
              />

              {getError("email") && (
                <p className="text-red-500 text-xs mt-1">{getError("email")}</p>
              )}
            </div>

            {/* Phone */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Phone
              </label>

              <div className="flex gap-2 w-full">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="border rounded-lg px-2 py-3 outline-none border-[#00CED1] bg-white shadow-sm focus:shadow-md transition"
                >
                  <option value="+91">🇮🇳 +91 (IN)</option>
                </select>

                <input
                  type="tel"
                  placeholder="eg. 1234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  maxLength={10}
                  className={`border rounded-lg px-3 py-3 w-full min-w-0 placeholder:text-gray-500 outline-none flex-1 shadow-sm focus:shadow-md transition ${inputBorder("phone")}`}
                />
              </div>

              {getError("phone") && (
                <p className="text-red-500 text-xs mt-1">{getError("phone")}</p>
              )}
            </div>

            {/* Password */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Password<span className="text-red-600">*</span>
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`border rounded-lg px-3 py-3 pr-12 w-full placeholder:text-gray-500 outline-none shadow-sm focus:shadow-md transition ${inputBorder("password")}`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {getError("password") && (
                <p className="text-red-500 text-xs mt-1">
                  {getError("password")}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Confirm Password<span className="text-red-600">*</span>
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`border rounded-lg px-3 py-3 pr-12 w-full placeholder:text-gray-500 outline-none shadow-sm focus:shadow-md transition ${inputBorder("confirmPassword")}`}
                />

                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>

              {getError("confirmPassword") && (
                <p className="text-red-500 text-xs mt-1">
                  {getError("confirmPassword")}
                </p>
              )}
            </div>

            {/* Image Upload */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Profile Image
              </label>

              <div
                className="border-2 border-dashed border-[#00CED1] rounded-lg h-32 flex flex-col items-center justify-center cursor-pointer w-full shadow-sm hover:shadow-md transition overflow-hidden"
                onDrop={handleImageDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => document.getElementById("imageInput").click()}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Profile Preview"
                    className="h-full w-full object-contain rounded-lg"
                  />
                ) : (
                  <p className="text-gray-400">
                    Drag & Drop or Click to Upload
                  </p>
                )}

                <input
                  type="file"
                  id="imageInput"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageSelect}
                />
              </div>

              {getError("avatar") && (
                <p className="text-red-500 text-xs mt-1">
                  {getError("avatar")}
                </p>
              )}
            </div>

            {/* Allergies */}
            <div>
              <ToggleButton
                label="Has Allergies?"
                checked={formData.has_allergy}
                onChange={(value) =>
                  handleToggle("has_allergy", "allergy_remarks", value)
                }
                textareaLabel="Allergy Details"
                placeholder="Mention any allergies (e.g. hair dye, fragrance, chemicals)..."
                value={formData.allergy_remarks}
                onTextareaChange={(value) =>
                  handleRemarks("allergy_remarks", value)
                }
              />
              {getError("allergy_remarks") && (
                <p className="text-red-500 text-xs mt-1">
                  {getError("allergy_remarks")}
                </p>
              )}
            </div>

            {/* Sensitivities */}
            <div>
              <ToggleButton
                label="Has Skin/Hair Sensitivity?"
                checked={formData.has_sensitivity}
                onChange={(value) =>
                  handleToggle("has_sensitivity", "sensitivity_remarks", value)
                }
                textareaLabel="Sensitivity Details"
                placeholder="Mention any skin or scalp sensitivity..."
                value={formData.sensitivity_remarks}
                onTextareaChange={(value) =>
                  handleRemarks("sensitivity_remarks", value)
                }
              />
              {getError("sensitivity_remarks") && (
                <p className="text-red-500 text-xs mt-1">
                  {getError("sensitivity_remarks")}
                </p>
              )}
            </div>

            {/* Medical Conditions */}
            <div>
              <ToggleButton
                label="Has Medical Conditions?"
                checked={formData.has_medical_condition}
                onChange={(value) =>
                  handleToggle(
                    "has_medical_condition",
                    "medical_condition_remarks",
                    value,
                  )
                }
                textareaLabel="Medical Condition Details"
                placeholder="Mention any relevant medical conditions..."
                value={formData.medical_condition_remarks}
                onTextareaChange={(value) =>
                  handleRemarks("medical_condition_remarks", value)
                }
              />
              {getError("medical_condition_remarks") && (
                <p className="text-red-500 text-xs mt-1">
                  {getError("medical_condition_remarks")}
                </p>
              )}
            </div>

            {/* Signup Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#00CED1] to-black text-white font-semibold py-3 rounded-3xl transition hover:opacity-90 hover:shadow-lg mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing up..." : "Sign Up"}
            </button>

            {/* Login Link */}
            <p className="text-center text-base font-medium mt-4 text-black">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#00CED1] cursor-pointer font-semibold hover:underline"
              >
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
