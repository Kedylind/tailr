import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Eye, EyeOff, ArrowLeft, Mail, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { queryClient } from "@/lib/queryClient";
import heroImage from "@assets/Mid-Century_Glamour_at_Dusk_1764708483791.png";
import logoImage from "@assets/ChatGPT Image Nov 30, 2025 at 12_22_30 PM 2_1764523681886.png";

export default function Signup() {
  const [, navigate] = useLocation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Signup failed");
        return;
      }

      // Store user in localStorage and redirect
      localStorage.setItem("tailr_user", JSON.stringify(data));
      await queryClient.invalidateQueries({ queryKey: ["auth"] });
      window.location.href = "/home";
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col relative overflow-hidden">
      {/* Hero Image at Top with Gradient Fade */}
      <div className="absolute top-0 left-0 right-0 h-[280px] z-0">
        <img 
          src={heroImage} 
          alt="Tailr lifestyle" 
          className="w-full h-full object-cover object-top"
        />
        {/* Gradient overlay for smooth fade */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#fdfbf7]/60 to-[#fdfbf7]" />
      </div>

      {/* Back Button */}
      <div className="p-4 relative z-20">
        <button 
          onClick={() => navigate("/")} 
          className="p-2 -ml-2 text-gray-700 hover:text-gray-900 bg-white/60 backdrop-blur-sm rounded-full"
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-10 pt-[160px] relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          {/* Logo */}
          <div className="text-center mb-6">
            <img 
              src={logoImage} 
              alt="Tailr" 
              className="h-16 mx-auto mb-3 object-contain"
            />
            <p className="text-gray-500 text-sm">Create your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="pl-10 h-12 bg-white border-gray-200 focus:border-[#9B2335] focus:ring-[#9B2335]"
                  data-testid="input-firstname"
                />
              </div>
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="h-12 bg-white border-gray-200 focus:border-[#9B2335] focus:ring-[#9B2335]"
                  data-testid="input-lastname"
                />
              </div>
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12 bg-white border-gray-200 focus:border-[#9B2335] focus:ring-[#9B2335]"
                required
                data-testid="input-email"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-12 bg-white border-gray-200 focus:border-[#9B2335] focus:ring-[#9B2335]"
                required
                data-testid="input-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10 h-12 bg-white border-gray-200 focus:border-[#9B2335] focus:ring-[#9B2335]"
                required
                data-testid="input-confirm-password"
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm text-center"
              >
                {error}
              </motion.p>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-[#9B2335] hover:bg-[#9B2335]/90 text-white font-medium text-base"
              data-testid="button-signup"
            >
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-[#9B2335] font-medium hover:underline"
                data-testid="link-login"
              >
                Sign In
              </button>
            </p>
          </div>

          <p className="mt-6 text-xs text-gray-400 text-center px-4">
            By creating an account, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>
      </div>
    </div>
  );
}
