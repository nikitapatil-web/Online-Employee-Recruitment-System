import React, { useState, useEffect } from "react";
import { Briefcase, Users, MessageSquare, Sparkles, LogOut, CheckCircle2, AlertCircle, MapPin, Building, Compass, Lock, Mail, User as UserIcon, ArrowRight, Star } from "lucide-react";
import { User, Profile, Job, Category } from "./types";
import JobList from "./components/JobList";
import JobSeekerDashboard from "./components/JobSeekerDashboard";
import RecruiterDashboard from "./components/RecruiterDashboard";
import AdminDashboard from "./components/AdminDashboard";
import FeedbackSection from "./components/FeedbackSection";

export default function App() {
  // Session authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem("recruitment_user");
    return cached ? JSON.parse(cached) : null;
  });

  // Current Seeker Profile (if role is jobseeker)
  const [profile, setProfile] = useState<Profile | null>(null);

  // Global Categories for job filters and admin management
  const [categories, setCategories] = useState<Category[]>([]);

  // Navigation tab for logged-in UI
  const [navTab, setNavTab] = useState<"find" | "dashboard" | "feedback">("find");

  // Authentication Forms State
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authRole, setAuthRole] = useState<"jobseeker" | "recruiter" | "admin">("jobseeker");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Global jobs registry (needed to check details)
  const [globalJobs, setGlobalJobs] = useState<Job[]>([]);

  useEffect(() => {
    fetchCategories();
    fetchGlobalJobs();
    if (currentUser?.role === "jobseeker") {
      fetchSeekerProfile();
    }
  }, [currentUser]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) setCategories(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchGlobalJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      if (res.ok) setGlobalJobs(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSeekerProfile = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/profile/${currentUser.id}`);
      if (res.ok) setProfile(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  // Auth Operations
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(true);

    try {
      if (isLoginMode) {
        // Login Flow
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail, password: authPassword }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login credentials rejected.");

        setCurrentUser(data.user);
        localStorage.setItem("recruitment_user", JSON.stringify(data.user));
        setAuthSuccess("Authenticated! Welcome to your dashboard.");
        setAuthEmail("");
        setAuthPassword("");
      } else {
        // Registration Flow
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: authEmail,
            password: authPassword,
            name: authName,
            role: authRole,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to register.");

        setAuthSuccess("Registration successful! You can now log in.");
        setIsLoginMode(true);
        setAuthName("");
      }
    } catch (err: any) {
      setAuthError(err.message || "Something went wrong.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setProfile(null);
    localStorage.removeItem("recruitment_user");
    setNavTab("find");
  };

  // Profile Updating Callback (Job Seeker)
  const handleUpdateProfile = async (updated: Partial<Profile>) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/profile/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Save/Unsave Job Callback
  const handleToggleSaveJob = async (jobId: string) => {
    if (!currentUser || currentUser.role !== "jobseeker") return;
    try {
      const res = await fetch(`/api/jobs/${jobId}/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      if (res.ok) {
        const data = await res.json();
        if (profile) {
          setProfile({ ...profile, savedJobs: data.savedJobs });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Apply to Job Callback (Saves application and runs Gemini neural screening)
  const handleApplyJob = async (jobId: string, resumeText: string) => {
    if (!currentUser) throw new Error("Please log in first.");

    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId,
        jobseekerId: currentUser.id,
        resumeText,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to submit application.");
    }

    // Refresh Seeker Profile immediately to display status
    await fetchSeekerProfile();
  };

  // Pre-seed instant login credentials for easy evaluation
  const handleDemoLogin = (role: "admin" | "recruiter" | "jobseeker") => {
    setAuthEmail(
      role === "admin"
        ? "admin@recruitment.com"
        : role === "recruiter"
        ? "recruiter@technova.com"
        : "seeker@gmail.com"
    );
    setAuthPassword(role === "admin" ? "admin" : role === "recruiter" ? "password" : "password");
    setIsLoginMode(true);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans antialiased text-slate-800">
      
      {/* Header Shell Control */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center shadow-sm">
              <Briefcase size={20} className="stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 text-base leading-none tracking-tight">RecruitFlow AI</h1>
              <span className="text-[10px] text-slate-400 font-medium">Online Intelligent Recruitment</span>
            </div>
          </div>

          {/* Navigation link triggers (For authenticated sessions) */}
          {currentUser && (
            <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
              <button
                onClick={() => setNavTab("find")}
                className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition ${
                  navTab === "find"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <Compass size={14} />
                Explore Openings
              </button>
              <button
                onClick={() => setNavTab("dashboard")}
                className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition ${
                  navTab === "dashboard"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <Sparkles size={14} className="text-amber-500" />
                My Dashboard
              </button>
              <button
                onClick={() => setNavTab("feedback")}
                className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition ${
                  navTab === "feedback"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <MessageSquare size={14} />
                Feedback
              </button>
            </nav>
          )}

          {/* User Account Controls */}
          {currentUser ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
                <span className={`text-[9px] font-bold border px-2 py-0.2 rounded uppercase ${
                  currentUser.role === "admin"
                    ? "bg-slate-100 text-slate-800 border-slate-200"
                    : currentUser.role === "recruiter"
                    ? "bg-blue-50 text-blue-700 border-blue-100"
                    : "bg-indigo-50 text-indigo-700 border-indigo-100"
                }`}>
                  {currentUser.role}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-100 transition"
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
              Visitor Session
            </span>
          )}
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser ? (
          <div className="space-y-6">
            
            {/* Mobile Navigation bar */}
            <div className="md:hidden flex bg-white border border-slate-100 p-1 rounded-xl shadow-xs gap-1">
              <button
                onClick={() => setNavTab("find")}
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition ${
                  navTab === "find" ? "bg-indigo-600 text-white" : "text-slate-500"
                }`}
              >
                Explore
              </button>
              <button
                onClick={() => setNavTab("dashboard")}
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition ${
                  navTab === "dashboard" ? "bg-indigo-600 text-white" : "text-slate-500"
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setNavTab("feedback")}
                className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition ${
                  navTab === "feedback" ? "bg-indigo-600 text-white" : "text-slate-500"
                }`}
              >
                Feedback
              </button>
            </div>

            {/* TAB RENDERS */}
            {navTab === "find" && (
              <JobList
                currentUser={currentUser}
                savedJobIds={profile?.savedJobs || []}
                appliedJobIds={profile?.appliedJobs?.map((a) => a.jobId) || []}
                onToggleSaveJob={handleToggleSaveJob}
                onApplyJob={handleApplyJob}
                categories={categories}
              />
            )}

            {navTab === "dashboard" && (
              <>
                {currentUser.role === "admin" && (
                  <AdminDashboard currentUser={currentUser} onRefreshJobs={fetchGlobalJobs} />
                )}
                {currentUser.role === "recruiter" && (
                  <RecruiterDashboard currentUser={currentUser} onRefreshJobs={fetchGlobalJobs} />
                )}
                {currentUser.role === "jobseeker" && (
                  <JobSeekerDashboard
                    currentUser={currentUser}
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                    jobs={globalJobs}
                  />
                )}
              </>
            )}

            {navTab === "feedback" && <FeedbackSection />}
          </div>
        ) : (
          /* Visitor Landing with elegant dual Auth Panel */
          <div className="space-y-12">
            
            {/* Landing Hero */}
            <div className="text-center space-y-4 max-w-3xl mx-auto py-4">
              <div className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
                <Sparkles size={13} className="text-amber-500 animate-spin" />
                Google Gemini-3.5-Flash Powered Resumé Screening
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight leading-tight">
                Neural Talent Acquisition &amp; Hiring Platform
              </h2>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
                A modern system incorporating automated resume screening, matching diagnostics, interview prep generators, and comprehensive metrics dashboards.
              </p>
            </div>

            {/* Visual Bento Grid showing three key user interfaces */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">1</div>
                <h4 className="font-bold text-slate-800 text-sm">For Job Seekers</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Upload plain-text CVs, modify your active skill tag portfolio, and receive immediate AI vacancies match ratings.
                </p>
              </div>

              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">2</div>
                <h4 className="font-bold text-slate-800 text-sm">For Corporate Recruiters</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Publish openings using generative description utilities, review screened matches, and book interviews.
                </p>
              </div>

              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-2">
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">3</div>
                <h4 className="font-bold text-slate-800 text-sm">For Platform Admins</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Track company sector metrics, oversee user registration caches, manage industrial categories, and extract reports.
                </p>
              </div>
            </div>

            {/* Auth Cards and Demos Section */}
            <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              
              {/* Left Column: Quick Evaluation / Demonstration Credentials */}
              <div className="lg:col-span-5 space-y-6 lg:border-r lg:border-slate-100 lg:pr-8">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Quick Demo Credentials</h3>
                  <p className="text-xs text-slate-500 mt-1">Select any role profile below to instantly populate pre-seeded evaluation metrics and data.</p>
                </div>

                <div className="space-y-2.5">
                  <button
                    onClick={() => handleDemoLogin("jobseeker")}
                    className="w-full text-left p-3.5 rounded-xl border border-indigo-100 hover:border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-900 transition flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold">Sign in as Job Seeker</p>
                      <p className="text-[10px] text-indigo-700 mt-0.5">Demo: seeker@gmail.com (pw: password)</p>
                    </div>
                    <ArrowRight size={14} className="text-indigo-400 shrink-0" />
                  </button>

                  <button
                    onClick={() => handleDemoLogin("recruiter")}
                    className="w-full text-left p-3.5 rounded-xl border border-blue-100 hover:border-blue-200 bg-blue-50/50 hover:bg-blue-50 text-blue-900 transition flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold">Sign in as Recruiter</p>
                      <p className="text-[10px] text-blue-700 mt-0.5">Demo: recruiter@technova.com (pw: password)</p>
                    </div>
                    <ArrowRight size={14} className="text-blue-400 shrink-0" />
                  </button>

                  <button
                    onClick={() => handleDemoLogin("admin")}
                    className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 transition flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold">Sign in as System Admin</p>
                      <p className="text-[10px] text-slate-600 mt-0.5">Demo: admin@recruitment.com (pw: admin)</p>
                    </div>
                    <ArrowRight size={14} className="text-slate-400 shrink-0" />
                  </button>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-[10px] text-slate-500 leading-relaxed">
                  <strong>Evaluation Note:</strong> All mock database CRUD operations are persisted inside local workspace file systems (<code className="font-mono bg-slate-200/50 px-1 py-0.2 rounded">db.json</code>) so they remain active and queryable across browser refreshes.
                </div>
              </div>

              {/* Right Column: Dynamic Form */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 text-base">
                    {isLoginMode ? "Secure Member Login" : "Register New Account"}
                  </h3>
                  <button
                    onClick={() => {
                      setIsLoginMode(!isLoginMode);
                      setAuthError("");
                      setAuthSuccess("");
                    }}
                    className="text-xs text-indigo-600 hover:underline font-semibold"
                  >
                    {isLoginMode ? "Need an account? Register" : "Already registered? Login"}
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authError && <p className="text-xs text-rose-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{authError}</p>}
                  {authSuccess && <p className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">{authSuccess}</p>}

                  {/* Name (Registration Only) */}
                  {!isLoginMode && (
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-600">Your Full Name</label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-3 text-slate-400" size={16} />
                        <input
                          type="text"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Sarah Jenkins"
                          className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                          required={!isLoginMode}
                        />
                      </div>
                    </div>
                  )}

                  {/* Email & Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-600">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                        <input
                          type="email"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="e.g. sarah@example.com"
                          className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-600">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
                        <input
                          type="password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Role Selector (Registration Only) */}
                  {!isLoginMode && (
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-600">Choose Portal Access Role</label>
                      <div className="grid grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setAuthRole("jobseeker")}
                          className={`py-2 px-3 rounded-lg border text-center text-xs font-semibold transition ${
                            authRole === "jobseeker"
                              ? "border-indigo-500 bg-indigo-50/50 text-indigo-700"
                              : "border-slate-200 text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          Job Seeker
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthRole("recruiter")}
                          className={`py-2 px-3 rounded-lg border text-center text-xs font-semibold transition ${
                            authRole === "recruiter"
                              ? "border-blue-500 bg-blue-50/50 text-blue-700"
                              : "border-slate-200 text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          Recruiter
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthRole("admin")}
                          className={`py-2 px-3 rounded-lg border text-center text-xs font-semibold transition ${
                            authRole === "admin"
                              ? "border-slate-500 bg-slate-100 text-slate-800"
                              : "border-slate-200 text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          System Admin
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-2"
                  >
                    {authLoading ? "Authenticating Account..." : isLoginMode ? "Log In" : "Register Profile"}
                    <ArrowRight size={13} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Styled Footer */}
      <footer className="bg-white border-t border-slate-100 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 font-medium">
          <p>&copy; 2026 Online Employee Recruitment System. Developed in full-stack Node.js/React.</p>
          <div className="flex gap-4">
            <span className="text-[10px] text-slate-300">Port 3000 Container Proxy</span>
            <span>AI Studio Showcase</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
