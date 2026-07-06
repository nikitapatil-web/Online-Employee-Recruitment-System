import React, { useState, useEffect } from "react";
import { Search, MapPin, Briefcase, DollarSign, Calendar, Sparkles, Star, ChevronRight, X, ArrowUpRight, Upload } from "lucide-react";
import { Job, Category, User } from "../types";

interface JobListProps {
  currentUser: User | null;
  savedJobIds: string[];
  appliedJobIds: string[];
  onToggleSaveJob: (jobId: string) => void;
  onApplyJob: (jobId: string, resumeText: string) => Promise<void>;
  categories: Category[];
}

export default function JobList({
  currentUser,
  savedJobIds,
  appliedJobIds,
  onToggleSaveJob,
  onApplyJob,
  categories
}: JobListProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search state
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");

  // Detailed Modal
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  
  // Apply Modal state
  const [applyJob, setApplyJob] = useState<Job | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadFileName, setUploadFileName] = useState("");
  const [submittingApply, setSubmittingApply] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [search, location, category, type]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (location) params.append("location", location);
      if (category) params.append("category", category);
      if (type) params.append("type", type);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (e) {
      console.error("Failed to fetch jobs: ", e);
    } finally {
      setLoading(false);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setApplyError("You must sign in as a Job Seeker to apply.");
      return;
    }
    if (!resumeText.trim()) {
      setApplyError("Please paste your resume text or upload a document to proceed.");
      return;
    }

    setSubmittingApply(true);
    setApplyError("");

    try {
      await onApplyJob(applyJob!.id, resumeText);
      setApplySuccess(true);
      setTimeout(() => {
        setApplySuccess(false);
        setApplyJob(null);
        setResumeText("");
        setUploadFileName("");
        // Re-fetch to reflect applied state
        fetchJobs();
      }, 3000);
    } catch (err: any) {
      setApplyError(err.message || "Failed to submit application.");
    } finally {
      setSubmittingApply(false);
    }
  };

  // Drag and drop handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      setUploadFileName(file.name);
      
      // Attempt reading as text
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setResumeText(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setUploadFileName(file.name);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setResumeText(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Bar Section */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">Advanced Job Search Engine</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search job title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Location e.g. San Francisco"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            />
          </div>
          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-sm py-2.5 px-3 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full text-sm py-2.5 px-3 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition bg-white"
            >
              <option value="">All Job Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
        </div>

        {/* Category Badge Quick selection */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-50">
          <span className="text-xs font-medium text-slate-400 mr-2">Quick categories:</span>
          <button
            onClick={() => setCategory("")}
            className={`px-3 py-1 text-xs font-medium rounded-full border transition ${
              category === ""
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            All Listings
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.name)}
              className={`px-3 py-1 text-xs font-medium rounded-full border transition ${
                category === c.name
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* JobList Render */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-slate-50 border border-slate-100 h-32 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 p-12 text-center shadow-sm">
          <Briefcase className="mx-auto text-slate-300 mb-3" size={40} />
          <h3 className="font-semibold text-slate-700">No vacancies match your query</h3>
          <p className="text-sm text-slate-500 mt-1">Try relaxing filters or adjusting your keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map((job) => {
            const isSaved = savedJobIds.includes(job.id);
            const isApplied = appliedJobIds.includes(job.id);

            return (
              <div
                key={job.id}
                className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-5 shadow-sm transition hover:shadow-md flex flex-col md:flex-row justify-between gap-4 items-start"
              >
                {/* Company & Core details */}
                <div className="flex gap-4 items-start">
                  <img
                    src={job.company?.logo || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150"}
                    alt={job.company?.name || "Company"}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-100 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        {job.type}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{job.category}</span>
                    </div>
                    <h3
                      onClick={() => setSelectedJob(job)}
                      className="font-semibold text-slate-800 text-lg hover:text-indigo-600 cursor-pointer mt-1 hover:underline flex items-center gap-1 group"
                    >
                      {job.title}
                      <ArrowUpRight size={16} className="text-slate-400 group-hover:text-indigo-600 transition" />
                    </h3>
                    <p className="text-sm font-medium text-slate-600">{job.company?.name}</p>
                    
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} className="text-slate-400" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign size={14} className="text-slate-400" />
                        {job.salary}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} className="text-slate-400" />
                        {new Date(job.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Requirements Tags */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {job.requirements.slice(0, 4).map((req, i) => (
                        <span key={i} className="text-xs bg-slate-50 text-slate-600 border border-slate-100 px-2 py-0.5 rounded-md">
                          {req}
                        </span>
                      ))}
                      {job.requirements.length > 4 && (
                        <span className="text-xs text-slate-400 px-1 py-0.5">+{job.requirements.length - 4} more</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex md:flex-col gap-2 w-full md:w-auto justify-end shrink-0 pt-2 md:pt-0 border-t md:border-0 border-slate-50">
                  <div className="flex items-center gap-2 w-full md:justify-end">
                    {currentUser && currentUser.role === "jobseeker" && (
                      <button
                        onClick={() => onToggleSaveJob(job.id)}
                        className={`p-2 rounded-lg border transition ${
                          isSaved
                            ? "border-amber-200 bg-amber-50 text-amber-500"
                            : "border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                        }`}
                        title={isSaved ? "Saved Job" : "Save Job"}
                      >
                        <Star size={18} fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    )}

                    {isApplied ? (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-lg w-full text-center">
                        Applied Successfully
                      </span>
                    ) : (
                      currentUser?.role === "jobseeker" && (
                        <button
                          onClick={() => setApplyJob(job)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-lg transition shadow-sm hover:shadow flex items-center gap-1.5 justify-center w-full"
                        >
                          Apply Now
                          <ChevronRight size={14} />
                        </button>
                      )
                    )}

                    {!currentUser && (
                      <button
                        disabled
                        className="px-4 py-2 bg-slate-100 text-slate-400 font-medium text-xs rounded-lg w-full text-center"
                        title="Sign in to apply"
                      >
                        Sign in to Apply
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl border border-slate-100 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-6">
            <div className="flex justify-between items-start">
              <div className="flex gap-4 items-center">
                <img
                  src={selectedJob.company?.logo}
                  alt={selectedJob.company?.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover border border-slate-100"
                />
                <div>
                  <h3 className="font-bold text-slate-800 text-xl">{selectedJob.title}</h3>
                  <p className="text-sm text-indigo-600 font-semibold">{selectedJob.company?.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
              <div>
                <p className="text-slate-400 font-medium">Job Category</p>
                <p className="font-semibold text-slate-700 mt-0.5">{selectedJob.category}</p>
              </div>
              <div>
                <p className="text-slate-400 font-medium">Type</p>
                <p className="font-semibold text-slate-700 mt-0.5">{selectedJob.type}</p>
              </div>
              <div>
                <p className="text-slate-400 font-medium">Salary Range</p>
                <p className="font-semibold text-slate-700 mt-0.5">{selectedJob.salary}</p>
              </div>
              <div>
                <p className="text-slate-400 font-medium">Location</p>
                <p className="font-semibold text-slate-700 mt-0.5">{selectedJob.location}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800 text-sm">Job Description</h4>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{selectedJob.description}</p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800 text-sm">Required Qualifications & Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedJob.requirements.map((req, i) => (
                  <span key={i} className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg border border-indigo-100/50">
                    {req}
                  </span>
                ))}
              </div>
            </div>

            {selectedJob.company?.description && (
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h4 className="font-semibold text-slate-800 text-sm">About the Company</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{selectedJob.company.description}</p>
                {selectedJob.company.website && (
                  <a
                    href={selectedJob.company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-600 hover:underline inline-block mt-1"
                  >
                    Visit company website &rarr;
                  </a>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs rounded-lg transition"
              >
                Close View
              </button>
              {currentUser?.role === "jobseeker" && !appliedJobIds.includes(selectedJob.id) && (
                <button
                  onClick={() => {
                    setApplyJob(selectedJob);
                    setSelectedJob(null);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-lg transition flex items-center gap-1"
                >
                  Apply to this Role
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Resume Upload & Applying Modal with AI Screening */}
      {applyJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl border border-slate-100 max-w-xl w-full p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Apply for {applyJob.title}</h3>
                <p className="text-xs text-slate-500">{applyJob.company?.name} &bull; AI Screening Enabled</p>
              </div>
              <button
                onClick={() => setApplyJob(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            {applySuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="inline-flex items-center justify-center p-3 bg-emerald-50 rounded-full text-emerald-600 border border-emerald-100 animate-bounce">
                  <Sparkles size={24} />
                </div>
                <h4 className="font-bold text-slate-800 text-lg">Application Submitted!</h4>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Our neural AI screened your profile against the vacancy requirements. Redirecting to your dashboard...
                </p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                {applyError && <p className="text-xs text-rose-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{applyError}</p>}

                {/* AI Screening Tip banner */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex gap-3 items-start">
                  <Sparkles className="text-indigo-600 mt-0.5 shrink-0" size={16} />
                  <p className="text-xs text-indigo-700 leading-relaxed">
                    <strong>AI Rating Engine:</strong> Upload or paste your CV text below. The embedded Gemini model will read your qualifications and grade overlap immediately!
                  </p>
                </div>

                {/* Drag and Drop resume text files */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                    isDragging ? "border-indigo-500 bg-indigo-50/50" : "border-slate-200 hover:border-indigo-400"
                  }`}
                  onClick={() => document.getElementById("resume-file")?.click()}
                >
                  <input
                    type="file"
                    id="resume-file"
                    className="hidden"
                    accept=".txt,.doc,.docx"
                    onChange={handleFileSelect}
                  />
                  <Upload className="mx-auto text-slate-400 mb-2 animate-pulse" size={24} />
                  <p className="text-xs font-semibold text-slate-600">
                    {uploadFileName ? `Uploaded: ${uploadFileName}` : "Drag and drop resume text files here"}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Supports text (.txt) file or click to select manual upload</p>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">Resume / CV Content (Plain Text)</label>
                  <textarea
                    rows={6}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="ALEX RIVERS&#10;Frontend Developer&#10;&#10;SKILLS: React, JavaScript, TypeScript, Tailwind CSS...&#10;&#10;EXPERIENCE:&#10;- Built web applications... "
                    className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none leading-relaxed"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setApplyJob(null)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingApply}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-lg transition disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {submittingApply ? "AI Screening Progress..." : "Submit Application"}
                    <Sparkles size={13} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
