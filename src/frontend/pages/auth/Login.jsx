"use client";

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { useUserAuth } from "../../context/UserAuthContext";

export default function LoginForm({ goSignup, goForgetPassword }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { login, loading } = useUserAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.includes("@")) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Enter a valid email",
        showConfirmButton: false,
        timer: 3000,
        confirmButtonColor: "#00CED1",
      });
      return;
    }

    try {
      const response = await login(email, password);

      Swal.fire({
        icon: "success",
        title: "Welcome!",
        text: "Login Successful",
        confirmButtonColor: "#00CED1",
      });

      if (from === location.state?.from) {
        navigate("/appointment", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Login failed:", err);

      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: err.message || "Invalid credentials",
        confirmButtonColor: "#00CED1",
      });
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-8 sm:py-10">
      {/* Main Login Wrapper */}
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 mb-5 text-gray-700 hover:text-[#00CED1] transition-all duration-300"
        >
          <ArrowLeft size={22} />
          <span className="text-sm font-semibold">Back to Home</span>
        </button>

        {/* Login Card */}
        <div
          className="w-full p-6 sm:p-10 rounded-2xl bg-white shadow-[0_25px_50px_rgba(0,206,209,0.4)] hover:shadow-[0_35px_60px_rgba(0,206,209,0.5)] transition-shadow duration-300"
          style={{ fontFamily: "var(--font-heading--family)" }}
        >
          {/* Heading */}
          <h2 className="text-center mb-8">
            <span className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-[#00CED1] via-[#40BFC1] to-gray-800 text-transparent bg-clip-text">
              Welcome Back!
            </span>

            <br />

            <span className="text-2xl font-medium text-gray-800">
              Login to Continue
            </span>
          </h2>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full">
            {/* Email */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Email <span className="text-red-600">*</span>
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border rounded-xl placeholder:text-gray-500 px-3 py-3 w-full border-[#00CED1] outline-none shadow-sm focus:shadow-md transition"
              />
            </div>

            {/* Password */}
            <div className="w-full">
              <label className="text-sm font-semibold text-gray-700">
                Password <span className="text-red-600">*</span>
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="border rounded-xl px-3 py-3 pr-12 w-full placeholder:text-gray-500 border-[#00CED1] outline-none shadow-sm focus:shadow-md transition"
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
            </div>

            {/* Forgot Password */}
            <p className="text-sm text-right text-[#00CED1] mt-1">
              <Link
                to="/forget-password"
                className="font-semibold hover:underline"
              >
                Forgot Password?
              </Link>
            </p>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#00CED1] to-black text-white font-semibold py-3 rounded-xl transition hover:opacity-90 hover:shadow-lg mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {/* Signup */}
            <p className="text-center text-base font-medium mt-4 text-black">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-[#00CED1] font-semibold hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
