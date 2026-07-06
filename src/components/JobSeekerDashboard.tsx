import React, { useState, useEffect } from "react";
import { UserPlus, Sparkles, Plus, Trash2, Calendar, FileText, CheckCircle2, AlertCircle, Save, Briefcase, Star, Clock } from "lucide-react";
import { User, Profile, Job } from "../types";

interface JobSeekerDashboardProps {
  currentUser: User;
  profile: Profile | null;
  onUpdateProfile: (updated: Partial<Profile>) => Promise<void>;
  jobs: Job[];
}

export interface Recommendation {
  job: Job;
  matchScore: number;
  explanation: string;
}

export default function JobSeekerDashboard({
  currentUser,
  profile,
  onUpdateProfile,
  jobs
}: JobSeekerDashboardProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "applications" | "recommendations">("profile");
  
  // Profile inputs
  const [title, setTitle] = useState(profile?.title || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [experience, setExperience] = useState(profile?.experience || "");
  const [education, setEducation] = useState(profile?.education || "");
  const [resumeText, setResumeText] = useState(profile?.resumeText || "");

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState("");

  // AI recommendations
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    if (profile) {
      setTitle(profile.title || "");
      setBio(profile.bio || "");
      setSkills(profile.skills || []);
      setExperience(profile.experience || "");
      setEducation(profile.education || "");
      setResumeText(profile.resumeText || "");
    }
  }, [profile]);

  useEffect(() => {
    if (activeTab === "recommendations" && profile?.skills?.length) {
      fetchRecommendations();
    }
  }, [activeTab, profile]);

  const fetchRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const res = await fetch("/api/ai/match-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (e) {
      console.error("Failed to fetch AI job matches: ", e);
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess("");
    try {
      await onUpdateProfile({
        title,
        bio,
        skills,
        experience,
        education,
        resumeText
      });
      setSaveSuccess("Profile and resume saved successfully!");
      setTimeout(() => setSaveSuccess(""), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Helper status color mapping
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "applied":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "shortlisted":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "interviewed":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "hired":
        return "bg-emerald-50 text-emerald-700 border-emerald-100 font-semibold";
      case "rejected":
        return "bg-rose-50 text-rose-700 border-rose-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  return (
    <div className="space-y-6">
      {/* Role Summary Banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Welcome back, {currentUser.name}!</h2>
          <p className="text-xs text-indigo-100 mt-1">Manage your professional seeker profile, track application stages, and analyze AI matching diagnostics.</p>
        </div>
        <div className="bg-white/10 px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-sm self-stretch sm:self-auto text-center border border-white/10">
          Job Seeker Portal
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-100 gap-6">
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "profile"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          My Profile & Resume
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "applications"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Track Applications ({profile?.appliedJobs?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab("recommendations")}
          className={`pb-3 text-sm font-medium border-b-2 transition flex items-center gap-1.5 ${
            activeTab === "recommendations"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sparkles size={14} className="text-amber-500 fill-amber-500 animate-pulse" />
          AI Job Matches
        </button>
      </div>

      {/* TAB: PROFILE */}
      {activeTab === "profile" && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col - Core Bio & Skills */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="font-semibold text-slate-800 text-sm">Professional Header</h3>
                
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">Headline Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Architect"
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">Short Bio</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly describe your core interests..."
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none"
                  />
                </div>
              </div>

              {/* Skills Tags section */}
              <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="font-semibold text-slate-800 text-sm">Skill Tags</h3>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add skill e.g. React"
                    className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition shrink-0 flex items-center justify-center"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {skills.length === 0 ? (
                    <p className="text-xs text-slate-400">No skills added yet.</p>
                  ) : (
                    skills.map((skill, index) => (
                      <span
                        key={index}
                        className="text-xs font-medium bg-slate-50 text-slate-700 border border-slate-150 px-2.5 py-1 rounded-lg flex items-center gap-1 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition group cursor-pointer"
                        onClick={() => handleRemoveSkill(skill)}
                        title="Click to remove"
                      >
                        {skill}
                        <Trash2 size={11} className="text-slate-400 group-hover:text-rose-500" />
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right Col - Experience, Education, and Resume Text */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="font-semibold text-slate-800 text-sm">Experience & Education Details</h3>
                
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">Work Experience Summary</label>
                  <textarea
                    rows={4}
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Describe your employment history, bulleted highlights, and tech stacks used..."
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition leading-relaxed font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">Academic Education History</label>
                  <textarea
                    rows={3}
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="Degrees, universities, classes, certifications..."
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Saved Plain Text Resume (Critical for AI screening!) */}
              <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">Master Resume Text Document</h3>
                    <p className="text-[10px] text-slate-400">Keep this copy up to date. It is automatically screened when you apply for jobs.</p>
                  </div>
                  <FileText className="text-indigo-400 shrink-0" size={18} />
                </div>
                
                <textarea
                  rows={8}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your plain-text Resume / Curriculum Vitae here..."
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition leading-relaxed"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100">
            {saveSuccess && (
              <p className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
                <CheckCircle2 size={16} />
                {saveSuccess}
              </p>
            )}
            <div className="flex-1" />
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-5 py-2.5 rounded-lg flex items-center gap-2 transition disabled:opacity-50 shadow-sm"
            >
              <Save size={14} />
              {saving ? "Saving Changes..." : "Save Seeker Portfolio"}
            </button>
          </div>
        </form>
      )}

      {/* TAB: TRACK APPLICATIONS */}
      {activeTab === "applications" && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800 text-sm mb-4">Application History & Status Checks</h3>
            
            {!profile?.appliedJobs || profile.appliedJobs.length === 0 ? (
              <div className="text-center py-10">
                <Briefcase className="mx-auto text-slate-300 mb-2" size={32} />
                <p className="text-xs font-semibold text-slate-600">No applications sent yet</p>
                <p className="text-[11px] text-slate-400 mt-1">Navigate to the main listings feed to search and apply for jobs.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {profile.appliedJobs.map((appJob, idx) => {
                  const matchingJob = jobs.find((j) => j.id === appJob.jobId);
                  
                  return (
                    <div key={idx} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-slate-800 text-sm">
                            {matchingJob?.title || "Unknown Job Role"}
                          </h4>
                          <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full ${getStatusStyle(appJob.status)}`}>
                            {appJob.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {matchingJob?.company?.name || "Premium Employer"} &bull; Applied on: {new Date(appJob.appliedAt).toLocaleDateString()}
                        </p>

                        {/* Interview Notification alert */}
                        {appJob.interviewScheduled && (
                          <div className="mt-2 text-xs bg-amber-50 border border-amber-200 text-amber-800 p-2 rounded-lg flex items-center gap-2 max-w-md animate-pulse">
                            <Calendar size={14} className="text-amber-600 shrink-0" />
                            <div>
                              <strong>Interview Scheduled:</strong> {new Date(appJob.interviewScheduled).toLocaleString()}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs self-stretch sm:self-auto justify-end">
                        <div className="text-right">
                          <p className="text-[10px] text-slate-400 font-medium">AI Match Rank</p>
                          <p className="font-bold text-slate-700">{appJob.aiScreeningScore || 70}% Match</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: RECOMMENDATIONS (AI Powered) */}
      {activeTab === "recommendations" && (
        <div className="space-y-6">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex gap-3 items-start">
            <Sparkles className="text-indigo-600 mt-0.5 shrink-0" size={18} />
            <div>
              <h4 className="font-semibold text-indigo-900 text-sm">AI Skill Recommendation Engine</h4>
              <p className="text-xs text-indigo-700 leading-relaxed mt-1">
                The integrated Gemini model is actively comparing your skill tags (<strong>{skills.join(", ") || "None Added"}</strong>) against our overall corporate postings database to reveal optimized recommendations.
              </p>
            </div>
          </div>

          {skills.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-10 text-center">
              <AlertCircle className="mx-auto text-amber-500 mb-2" size={32} />
              <p className="text-xs font-semibold text-slate-600">Please enter skills to fetch matches</p>
              <p className="text-[11px] text-slate-400 mt-1">Head to "My Profile & Resume" to input software languages, libraries, and frameworks.</p>
            </div>
          ) : loadingRecs ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="bg-slate-50 border border-slate-100 h-28 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-10 text-center">
              <Briefcase className="mx-auto text-slate-300 mb-2" size={32} />
              <p className="text-xs font-semibold text-slate-600">No job matches found</p>
              <p className="text-[11px] text-slate-400 mt-1">We couldn't locate vacancies matching your specific specialties. Check back later!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((rec, index) => (
                <div key={index} className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-semibold text-slate-800 text-sm">{rec.job.title}</h4>
                      <div className="bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg shrink-0 text-right">
                        <p className="text-[9px] font-semibold text-emerald-800">Match Grade</p>
                        <p className="text-xs font-bold text-emerald-700">{rec.matchScore}%</p>
                      </div>
                    </div>
                    <p className="text-xs text-indigo-600 font-semibold">{rec.job.company?.name || "Premium Employer"}</p>
                    <p className="text-xs text-slate-500 mt-1 italic leading-relaxed">&ldquo;{rec.explanation}&rdquo;</p>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs text-slate-400">
                    <span>{rec.job.location} &bull; {rec.job.salary}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
