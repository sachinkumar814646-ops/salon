import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import ToggleButton from "../../components/common/ToggleButton";

const API_BASE = "https://jumeirah.premierwebtechservices.com/backend";

// Handles "/storage/users/a.png", "storage/users/a.png", "users/a.png" and full URLs
const getAvatarUrl = (path) => {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.replace(/^\/+/, "");
  return clean.startsWith("storage/")
    ? `${API_BASE}/${clean}`
    : `${API_BASE}/storage/${clean}`;
};

const toBool = (v) => v === true || v === 1 || v === "1";

// API user -> form state
const mapUserToForm = (u) => ({
  name: u?.name || "",
  email: u?.email || "",
  phone: u?.phone || "",
  has_allergy: toBool(u?.has_allergy),
  allergy_remarks: u?.allergy_remarks || "",
  has_sensitivity: toBool(u?.has_sensitivity),
  sensitivity_remarks: u?.sensitivity_remarks || "",
  has_medical_condition: toBool(u?.has_medical_condition),
  medical_condition_remarks: u?.medical_condition_remarks || "",
});

const inputClass =
  "w-full mt-1 p-3 bg-white/40 border rounded-xl shadow outline-none focus:shadow-md";

// Read-only row used in view mode
const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-gray-500 text-sm">{label}</p>
    <p className="mt-1 text-black font-medium break-words">
      {value || <span className="text-gray-400">Not provided</span>}
    </p>
  </div>
);

// Read-only health row (Yes/No + remarks)
const HealthItem = ({ label, active, remarks }) => (
  <div className="p-4 rounded-xl bg-white/40 border shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <p className="text-gray-700 text-sm font-semibold">{label}</p>
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          active ? "bg-red-100 text-red-700" : "bg-gray-200 text-gray-600"
        }`}
      >
        {active ? "Yes" : "No"}
      </span>
    </div>
    {active && remarks && (
      <p className="mt-2 text-black text-sm break-words">{remarks}</p>
    )}
  </div>
);

const UserProfile = () => {
  const { slug } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState(mapUserToForm(null));

  /* ---------- Fetch Profile ---------- */
  useEffect(() => {
    const userAuth = localStorage.getItem("user_auth");
    if (!userAuth) {
      toast.error("User not logged in");
      setLoading(false);
      return;
    }

    const { token } = JSON.parse(userAuth);

    fetch(`${API_BASE}/api/site/user/${slug}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((res) => {
        setUser(res.data);
        setFormData(mapUserToForm(res.data));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  /* ---------- Helpers ---------- */
  const getError = (key) => {
    const err = errors[key];
    if (!err) return null;
    return Array.isArray(err) ? err[0] : err;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Turning a toggle off also clears its remarks
  const handleToggle = (flagKey, remarksKey, value) => {
    setFormData((prev) => ({
      ...prev,
      [flagKey]: !!value,
      ...(value ? {} : { [remarksKey]: "" }),
    }));
    if (!value) setErrors((prev) => ({ ...prev, [remarksKey]: undefined }));
  };

  const handleRemarks = (remarksKey, value) => {
    setFormData((prev) => ({ ...prev, [remarksKey]: value }));
    setErrors((prev) => ({ ...prev, [remarksKey]: undefined }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "File too large",
        text: "Image size must not exceed 2 MB",
        confirmButtonColor: "#00CED1",
      });
      e.target.value = "";
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  /* ---------- Edit / Cancel ---------- */
  const startEditing = () => {
    setFormData(mapUserToForm(user));
    setErrors({});
    setIsEditing(true);
  };

  const cancelEditing = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFormData(mapUserToForm(user)); // discard changes
    setAvatar(null);
    setPreview(null);
    setErrors({});
    setIsEditing(false);
  };

  /* ---------- Submit ---------- */
  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.includes("@")) newErrors.email = "Enter a valid email";
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone must be 10 digits";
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

    return newErrors;
  };

  const handleSubmit = async () => {
    const userAuth = localStorage.getItem("user_auth");
    if (!userAuth) {
      toast.error("User not logged in");
      return;
    }

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error(Object.values(newErrors)[0]);
      return;
    }

    const { token } = JSON.parse(userAuth);
    setSaving(true);

    const form = new FormData();
    form.append("_method", "PUT");
    form.append("name", formData.name.trim());
    form.append("email", formData.email.trim());
    form.append("phone", formData.phone);

    form.append("has_allergy", formData.has_allergy ? 1 : 0);
    form.append(
      "allergy_remarks",
      formData.has_allergy ? formData.allergy_remarks.trim() : "",
    );

    form.append("has_sensitivity", formData.has_sensitivity ? 1 : 0);
    form.append(
      "sensitivity_remarks",
      formData.has_sensitivity ? formData.sensitivity_remarks.trim() : "",
    );

    form.append(
      "has_medical_condition",
      formData.has_medical_condition ? 1 : 0,
    );
    form.append(
      "medical_condition_remarks",
      formData.has_medical_condition
        ? formData.medical_condition_remarks.trim()
        : "",
    );

    if (avatar) form.append("avatar", avatar);

    try {
      const res = await fetch(`${API_BASE}/api/site/user/${slug}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: form,
      });

      const data = await res.json();

      if (res.ok && (data.success || data.status)) {
        const updatedUser = { ...user, ...(data.data || {}) };

        setUser(updatedUser);
        setFormData(mapUserToForm(updatedUser));
        setAvatar(null);
        if (preview) URL.revokeObjectURL(preview);
        setPreview(null);
        setErrors({});
        setIsEditing(false); // back to view mode

        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Your profile has been updated successfully",
          timer: 2000,
          showConfirmButton: false,
        });
        toast.success("Profile updated successfully");
      } else {
        if (data.errors) setErrors(data.errors);

        Swal.fire({
          icon: "error",
          title: "Update failed",
          text:
            (data.errors && Object.values(data.errors).flat()[0]) ||
            data.message ||
            "Something went wrong",
          confirmButtonColor: "#00CED1",
        });
      }
    } catch (err) {
      console.error(err);

      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Please try again later",
        confirmButtonColor: "#00CED1",
      });
      toast.error("Server error");
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Loader ---------- */
  /* ---------- Loader ---------- */
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center gap-3">
        <img
          src="/loading.png"
          alt="Loading..."
          className="w-32 h-32 object-contain"
        />

        <p className="text-gray-600 text-lg font-medium animate-pulse">
          Loading profile...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <span className="text-red-500 text-lg">User not found</span>
      </div>
    );
  }

  const avatarUrl = preview || getAvatarUrl(user.avatar);

  const avatarCircle = avatarUrl ? (
    <img
      src={avatarUrl}
      alt="profile"
      className="w-36 h-36 rounded-full object-cover border-4 border-green-900 shadow-xl"
    />
  ) : (
    <div className="w-36 h-36 rounded-full flex items-center justify-center bg-green-900 text-white text-4xl font-bold shadow-xl">
      {user.name?.charAt(0)}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br p-4 flex justify-center mt-12">
      <div className="w-full max-w-5xl bg-white/30 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
        {/* ---------- Profile Header ---------- */}
        <div className="flex flex-col md:flex-row items-center gap-6 p-6 rounded-2xl shadow-inner">
          <div className="relative">
            {isEditing ? (
              <>
                <label htmlFor="avatarUpload" className="cursor-pointer">
                  {avatarCircle}
                </label>

                <input
                  type="file"
                  id="avatarUpload"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                <span className="absolute bottom-1 right-1 px-3 py-1 rounded-xl bg-[#FF9C00] text-white text-xs shadow-md pointer-events-none">
                  Change
                </span>
              </>
            ) : (
              avatarCircle
            )}
          </div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-black">{user.name}</h2>
            <p className="text-gray-600">{user.email}</p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={startEditing}
              className="px-6 py-2 rounded-full bg-[#00CED1] text-white font-semibold shadow-md hover:opacity-90 transition"
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* ================= VIEW MODE ================= */}
        {!isEditing && (
          <>
            <h3 className="text-xl font-semibold text-black mt-10 mb-4">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 rounded-2xl shadow-md">
              <InfoItem label="Full Name" value={user.name} />
              <InfoItem label="Email Address" value={user.email} />
              <InfoItem label="Phone Number" value={user.phone} />
            </div>

            <h3 className="text-xl font-semibold text-black mt-10 mb-4">
              Health Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 rounded-2xl shadow-md">
              <HealthItem
                label="Allergies"
                active={toBool(user.has_allergy)}
                remarks={user.allergy_remarks}
              />
              <HealthItem
                label="Skin/Hair Sensitivity"
                active={toBool(user.has_sensitivity)}
                remarks={user.sensitivity_remarks}
              />
              <HealthItem
                label="Medical Conditions"
                active={toBool(user.has_medical_condition)}
                remarks={user.medical_condition_remarks}
              />
            </div>
          </>
        )}

        {/* ================= EDIT MODE ================= */}
        {isEditing && (
          <>
            <h3 className="text-xl font-semibold text-black mt-10 mb-4">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 rounded-2xl shadow-md">
              <div>
                <label className="text-gray-700 text-sm">Full Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`${inputClass} ${getError("name") ? "border-red-500" : ""}`}
                />
                {getError("name") && (
                  <p className="text-red-500 text-xs mt-1">
                    {getError("name")}
                  </p>
                )}
              </div>

              <div>
                <label className="text-gray-700 text-sm">Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`${inputClass} ${getError("email") ? "border-red-500" : ""}`}
                />
                {getError("email") && (
                  <p className="text-red-500 text-xs mt-1">
                    {getError("email")}
                  </p>
                )}
              </div>

              <div>
                <label className="text-gray-700 text-sm">Phone Number</label>
                <input
                  name="phone"
                  type="tel"
                  maxLength={10}
                  value={formData.phone}
                  onChange={(e) =>
                    handleChange({
                      target: {
                        name: "phone",
                        value: e.target.value.replace(/\D/g, ""),
                      },
                    })
                  }
                  className={`${inputClass} ${getError("phone") ? "border-red-500" : ""}`}
                />
                {getError("phone") && (
                  <p className="text-red-500 text-xs mt-1">
                    {getError("phone")}
                  </p>
                )}
              </div>
            </div>

            <h3 className="text-xl font-semibold text-black mt-10 mb-4">
              Health Details
            </h3>

            <div className="flex flex-col gap-4 p-6 rounded-2xl shadow-md">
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
                    handleToggle(
                      "has_sensitivity",
                      "sensitivity_remarks",
                      value,
                    )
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
            </div>

            {/* ---------- Buttons ---------- */}
            <div className="mt-8 flex justify-end gap-4">
              <button
                type="button"
                className="px-6 py-2 rounded-xl bg-gray-300 shadow"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving}
                className="px-6 py-2 bg-[#00CED1] text-black rounded-full hover:bg-gradient-to-r from-[#00CED1] to-black hover:text-white transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
