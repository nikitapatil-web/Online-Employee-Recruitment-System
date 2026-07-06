import React, { useState, useEffect } from "react";
import { Plus, Building, FileText, Sparkles, Check, X, Calendar, Settings, AlertCircle, Edit, Trash2, ArrowRight, UserCheck, Download } from "lucide-react";
import { User, Company, Job, Application } from "../types";

interface RecruiterDashboardProps {
  currentUser: User;
  onRefreshJobs: () => void;
}

export default function RecruiterDashboard({ currentUser, onRefreshJobs }: RecruiterDashboardProps) {
  const [activeTab, setActiveTab] = useState<"jobs" | "applicants" | "company">("jobs");

  // Companies state
  const [company, setCompany] = useState<Company | null>(null);
  const [compName, setCompName] = useState("");
  const [compLogo, setCompLogo] = useState("");
  const [compIndustry, setCompIndustry] = useState("");
  const [compLocation, setCompLocation] = useState("");
  const [compWebsite, setCompWebsite] = useState("");
  const [compDesc, setCompDesc] = useState("");
  const [compMsg, setCompMsg] = useState("");

  // Posted Jobs state
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);

  // Applicants state
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // Job creation modal
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [jobCategory, setJobCategory] = useState("Software Development");
  const [jobType, setJobType] = useState("Full-time");
  const [jobSalary, setJobSalary] = useState("$90,000 - $110,000");
  const [jobLocation, setJobLocation] = useState("");
  const [jobReqs, setJobReqs] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [jobMsg, setJobMsg] = useState("");

  // Interview scheduling modal
  const [scheduleApp, setScheduleApp] = useState<Application | null>(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [scheduleLoading, setScheduleLoading] = useState(false);

  // Interview Prep state
  const [activePrepCandidate, setActivePrepCandidate] = useState<Application | null>(null);
  const [prepQuestions, setPrepQuestions] = useState<string[]>([]);
  const [prepTips, setPrepTips] = useState<string[]>([]);
  const [loadingPrep, setLoadingPrep] = useState(false);

  // Categories list
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    fetchCompany();
    fetchMyJobs();
    fetchApplicants();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) setCategories(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCompany = async () => {
    try {
      const res = await fetch(`/api/companies?recruiterId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setCompany(data[0]);
          setCompName(data[0].name);
          setCompLogo(data[0].logo);
          setCompIndustry(data[0].industry);
          setCompLocation(data[0].location);
          setCompWebsite(data[0].website);
          setCompDesc(data[0].description);
        }
      }
    } catch (e) {
      console.error("Failed to load company: ", e);
    }
  };

  const fetchMyJobs = async () => {
    setLoadingJobs(true);
    try {
      const res = await fetch(`/api/jobs?recruiterId=${currentUser.id}`);
      if (res.ok) setMyJobs(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchApplicants = async () => {
    setLoadingApplicants(true);
    try {
      const res = await fetch(`/api/applications?recruiterId=${currentUser.id}`);
      if (res.ok) setApplicants(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompMsg("");
    try {
      const url = company ? `/api/companies/${company.id}` : "/api/companies";
      const method = company ? "PUT" : "POST";
      const body = {
        name: compName,
        logo: compLogo,
        industry: compIndustry,
        location: compLocation,
        website: compWebsite,
        description: compDesc,
        recruiterId: currentUser.id
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok) {
        setCompMsg("Company profile successfully updated!");
        setCompany(data.company || body);
        setTimeout(() => setCompMsg(""), 4000);
      } else {
        setCompMsg(data.error || "Failed to save company");
      }
    } catch (err: any) {
      setCompMsg(err.message || "An error occurred.");
    }
  };

  const handleGenerateAIDesc = async () => {
    if (!jobTitle) {
      setJobMsg("Please enter a job title first.");
      return;
    }
    setGeneratingDesc(true);
    setJobMsg("");
    try {
      const res = await fetch("/api/ai/generate-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: jobTitle,
          requirements: jobReqs,
          location: jobLocation,
          companyId: company?.id
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setJobDesc(data.description);
      }
    } catch (e) {
      console.error("AI Generation failed: ", e);
    } finally {
      setGeneratingDesc(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company) {
      setJobMsg("Please register your company profile first before posting jobs.");
      return;
    }
    setJobMsg("");

    try {
      const reqList = jobReqs.split(",").map(r => r.trim()).filter(Boolean);
      const body = {
        title: jobTitle,
        description: jobDesc,
        requirements: reqList,
        location: jobLocation,
        salary: jobSalary,
        type: jobType,
        category: jobCategory,
        companyId: company.id,
        recruiterId: currentUser.id
      };

      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setJobMsg("Job successfully posted!");
        setJobTitle("");
        setJobReqs("");
        setJobDesc("");
        setJobLocation("");
        setTimeout(() => {
          setShowJobModal(false);
          setJobMsg("");
          fetchMyJobs();
          onRefreshJobs();
        }, 1500);
      } else {
        const data = await res.json();
        setJobMsg(data.error || "Failed to post job");
      }
    } catch (err: any) {
      setJobMsg(err.message || "An error occurred.");
    }
  };

  const handleUpdateAppStatus = async (appId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchApplicants();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleApp || !interviewDate) return;
    setScheduleLoading(true);

    try {
      const res = await fetch(`/api/applications/${scheduleApp.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "interviewed",
          interviewDate
        }),
      });

      if (res.ok) {
        setScheduleApp(null);
        setInterviewDate("");
        fetchApplicants();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setScheduleLoading(false);
    }
  };

  const handleLoadInterviewPrep = async (app: Application) => {
    setActivePrepCandidate(app);
    setLoadingPrep(true);
    setPrepQuestions([]);
    setPrepTips([]);

    try {
      const res = await fetch("/api/ai/interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: app.jobId,
          candidateId: app.jobseekerId
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPrepQuestions(data.questions || []);
        setPrepTips(data.tips || []);
      }
    } catch (e) {
      console.error("AI Prep Generation failed: ", e);
    } finally {
      setLoadingPrep(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (confirm("Are you sure you want to delete this job vacancy listing?")) {
      try {
        const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
        if (res.ok) {
          fetchMyJobs();
          onRefreshJobs();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  // CSV/Report Export simulation
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Candidate Name,Candidate Email,Applied Job,AI Overlap Score,Status,Interview Date\n";
    
    applicants.forEach((app) => {
      const row = `"${app.seekerDetails?.name}","${app.seekerDetails?.email}","${app.jobDetails?.title}",${app.aiScore},"${app.status}","${app.interviewDate || 'None'}"`;
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Applicants_Recruitment_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Recruitment Console</h2>
          <p className="text-xs text-blue-100 mt-1">Configure company profiles, design job vacancies, track candidate match diagnostics, and generate reports.</p>
        </div>
        <div className="bg-white/10 px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-sm self-stretch sm:self-auto text-center border border-white/10">
          Corporate Recruiter Portal
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 gap-6">
        <button
          onClick={() => setActiveTab("jobs")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "jobs"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Job Postings ({myJobs.length})
        </button>
        <button
          onClick={() => setActiveTab("applicants")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "applicants"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Applicants & AI screening ({applicants.length})
        </button>
        <button
          onClick={() => setActiveTab("company")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "company"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Company Profile
        </button>
      </div>

      {/* TAB: JOB POSTINGS */}
      {activeTab === "jobs" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 text-sm">Active vacancy openings</h3>
            <button
              onClick={() => {
                if (!company) {
                  alert("You must define a Company Profile first before publishing jobs.");
                  setActiveTab("company");
                  return;
                }
                setShowJobModal(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition shadow-sm"
            >
              <Plus size={14} />
              Post Job Opening
            </button>
          </div>

          {loadingJobs ? (
            <div className="bg-slate-50 border border-slate-100 h-28 rounded-xl animate-pulse" />
          ) : myJobs.length === 0 ? (
            <div className="bg-white border border-slate-150 rounded-xl p-8 text-center">
              <Building className="mx-auto text-slate-300 mb-2" size={32} />
              <p className="text-xs font-semibold text-slate-600">No vacancies published yet</p>
              <p className="text-[11px] text-slate-400 mt-1">Define your first listing to start collecting applicant resumes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myJobs.map((job) => (
                <div key={job.id} className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-semibold text-slate-800 text-sm">{job.title}</h4>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                        job.status === "open" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-500 border-slate-150"
                      }`}>
                        {job.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{job.category} &bull; {job.location}</p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-2.5 line-clamp-3 whitespace-pre-line">{job.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-50 mt-4 flex justify-between items-center">
                    <span className="text-xs font-semibold text-indigo-600">{job.salary}</span>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"
                      title="Delete Posting"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: CANDIDATES / APPLICANTS */}
      {activeTab === "applicants" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">Review incoming candidate resumes</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Automated screening reports generated by embedded Google AI</p>
            </div>
            {applicants.length > 0 && (
              <button
                onClick={handleExportCSV}
                className="border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-xs"
              >
                <Download size={13} />
                Export CSV Report
              </button>
            )}
          </div>

          {loadingApplicants ? (
            <div className="bg-slate-50 border border-slate-100 h-28 rounded-xl animate-pulse" />
          ) : applicants.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-xl p-10 text-center">
              <FileText className="mx-auto text-slate-300 mb-2" size={32} />
              <p className="text-xs font-semibold text-slate-600">No applicants yet</p>
              <p className="text-[11px] text-slate-400 mt-1">Job seeker submissions will show here with custom neural AI matching grades.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applicants.map((app) => (
                <div key={app.id} className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden divide-y divide-slate-100">
                  
                  {/* Top: Candidate basic details */}
                  <div className="p-4 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center bg-slate-50/50">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-800 text-base">{app.seekerDetails?.name}</h4>
                        <span className={`text-[9px] font-bold border px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border-indigo-150`}>
                          {app.seekerDetails?.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Applied for: <strong>{app.jobDetails?.title}</strong> &bull; Email: {app.seekerDetails?.email}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 w-full md:w-auto md:justify-end">
                      {app.status === "applied" && (
                        <>
                          <button
                            onClick={() => handleUpdateAppStatus(app.id, "shortlisted")}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition shadow-xs flex items-center gap-1"
                          >
                            <Check size={13} /> Shortlist
                          </button>
                          <button
                            onClick={() => setScheduleApp(app)}
                            className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs px-3 py-1.5 rounded-lg transition shadow-xs flex items-center gap-1"
                          >
                            <Calendar size={13} /> Schedule Interview
                          </button>
                        </>
                      )}

                      {app.status === "shortlisted" && (
                        <button
                          onClick={() => setScheduleApp(app)}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition shadow-xs flex items-center gap-1"
                        >
                          <Calendar size={13} /> Schedule Interview
                        </button>
                      )}

                      {app.status === "interviewed" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateAppStatus(app.id, "hired")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition shadow-xs"
                          >
                            Hire Candidate
                          </button>
                          <button
                            onClick={() => handleUpdateAppStatus(app.id, "rejected")}
                            className="bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {/* Display scheduled interview text */}
                      {app.interviewDate && (
                        <div className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1">
                          <Calendar size={12} />
                          Interview: {new Date(app.interviewDate).toLocaleString()}
                        </div>
                      )}

                      {app.status === "hired" && (
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg flex items-center gap-1">
                          <UserCheck size={12} /> Hired
                        </span>
                      )}

                      {app.status === "rejected" && (
                        <span className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-lg">
                          Rejected
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom: AI Screening Evaluation */}
                  <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-4 bg-white">
                    {/* Score section */}
                    <div className="lg:col-span-1 flex flex-col justify-center items-center border-r border-slate-50 pr-4 text-center">
                      <div className={`p-4 rounded-full border-4 flex flex-col items-center justify-center w-20 h-20 ${
                        app.aiScore >= 80 ? "border-emerald-500 text-emerald-700" : app.aiScore >= 60 ? "border-amber-500 text-amber-700" : "border-slate-300 text-slate-500"
                      }`}>
                        <span className="text-2xl font-black">{app.aiScore}</span>
                        <span className="text-[8px] font-semibold text-slate-400 uppercase">AI overlap</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 mt-2">Recommended Step: <span className="text-indigo-600">{app.aiAnalysis?.recommendation || "Review"}</span></p>
                    </div>

                    {/* Skills overlap summary */}
                    <div className="lg:col-span-3 space-y-3 pl-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Matched Skills Found</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {app.aiAnalysis?.matchedSkills?.length > 0 ? (
                              app.aiAnalysis.matchedSkills.map((sk: string, i: number) => (
                                <span key={i} className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100/50 px-1.5 py-0.5 rounded">
                                  {sk}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-slate-400">None detected</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Missing Requirements</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {app.aiAnalysis?.missingSkills?.length > 0 ? (
                              app.aiAnalysis.missingSkills.map((sk: string, i: number) => (
                                <span key={i} className="text-[10px] bg-rose-50 text-rose-700 border border-rose-100/50 px-1.5 py-0.5 rounded">
                                  {sk}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-emerald-600 font-medium">100% Core Skill Fit!</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">Neural suitability evaluation</span>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed italic">&ldquo;{app.aiAnalysis?.summary}&rdquo;</p>
                      </div>

                      {/* AI Interview Questions Prep */}
                      <div className="pt-2">
                        <button
                          onClick={() => handleLoadInterviewPrep(app)}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                        >
                          <Sparkles size={12} className="text-amber-500" />
                          Generate Custom Interview Guide for {app.seekerDetails?.name}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: COMPANY PROFILE */}
      {activeTab === "company" && (
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm max-w-xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Building className="text-indigo-600 shrink-0" size={20} />
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">Company Registration Details</h3>
              <p className="text-[10px] text-slate-400">Manage how job seekers perceive your organization and brand</p>
            </div>
          </div>

          <form onSubmit={handleCompanySubmit} className="space-y-4">
            {compMsg && <p className="text-xs text-slate-700 bg-indigo-50 p-2.5 rounded-lg border border-indigo-100">{compMsg}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1 space-y-1">
                <label className="block text-xs font-medium text-slate-600">Company Name</label>
                <input
                  type="text"
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  placeholder="e.g. TechNova Solutions"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  required
                />
              </div>

              <div className="col-span-2 sm:col-span-1 space-y-1">
                <label className="block text-xs font-medium text-slate-600">Corporate Sector/Industry</label>
                <input
                  type="text"
                  value={compIndustry}
                  onChange={(e) => setCompIndustry(e.target.value)}
                  placeholder="e.g. Technology & Software"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1 space-y-1">
                <label className="block text-xs font-medium text-slate-600">Headquarters Location</label>
                <input
                  type="text"
                  value={compLocation}
                  onChange={(e) => setCompLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div className="col-span-2 sm:col-span-1 space-y-1">
                <label className="block text-xs font-medium text-slate-600">Website URL</label>
                <input
                  type="url"
                  value={compWebsite}
                  onChange={(e) => setCompWebsite(e.target.value)}
                  placeholder="e.g. https://technova.io"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">Brand Logo Image URL</label>
              <input
                type="url"
                value={compLogo}
                onChange={(e) => setCompLogo(e.target.value)}
                placeholder="e.g. https://images.unsplash.com/photo-..."
                className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">Corporate Pitch & Description</label>
              <textarea
                rows={4}
                value={compDesc}
                onChange={(e) => setCompDesc(e.target.value)}
                placeholder="Brief summary of your corporate mission, culture, and projects..."
                className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-lg transition"
            >
              {company ? "Update Company Details" : "Register Brand Profile"}
            </button>
          </form>
        </div>
      )}

      {/* JOB CREATION MODAL WITH GOOGLE AI ASSISTANT */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl border border-slate-100 max-w-xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Create Job Listing</h3>
                <p className="text-xs text-slate-500">Publish a new corporate opening with automated AI descriptions</p>
              </div>
              <button
                onClick={() => setShowJobModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4">
              {jobMsg && <p className="text-xs text-slate-700 bg-indigo-50 p-2.5 rounded-lg border border-indigo-100">{jobMsg}</p>}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-600">Vacancy Title</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    required
                  />
                </div>

                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-600">Sector Category</label>
                  <select
                    value={jobCategory}
                    onChange={(e) => setJobCategory(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 col-span-3 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-600">Job Type</label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition bg-white"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                <div className="space-y-1 col-span-3 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-600">Estimated Salary</label>
                  <input
                    type="text"
                    value={jobSalary}
                    onChange={(e) => setJobSalary(e.target.value)}
                    placeholder="e.g. $110,000 - $130,000"
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  />
                </div>

                <div className="space-y-1 col-span-3 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-600">Workplace Location</label>
                  <input
                    type="text"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    placeholder="e.g. Remote (US) or hybrid"
                    className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">Required Skills (Comma-separated)</label>
                <input
                  type="text"
                  value={jobReqs}
                  onChange={(e) => setJobReqs(e.target.value)}
                  placeholder="e.g. React, TypeScript, Node.js, Express"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-medium text-slate-600">Listing Description</label>
                  <button
                    type="button"
                    onClick={handleGenerateAIDesc}
                    disabled={generatingDesc}
                    className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded-md"
                  >
                    <Sparkles size={11} className="text-amber-500 animate-spin" />
                    {generatingDesc ? "AI Writing..." : "Write with Google Gemini AI"}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Describe core duties, expectations, culture, and team structure..."
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition shadow-sm"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INTERVIEW SCHEDULER MODAL */}
      {scheduleApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl border border-slate-100 max-w-sm w-full p-5 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
              <h4 className="font-bold text-slate-800 text-base">Schedule Candidate Interview</h4>
              <button onClick={() => setScheduleApp(null)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleScheduleInterview} className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-500">Applicant: <strong>{scheduleApp.seekerDetails?.name}</strong></p>
                <p className="text-xs text-slate-500">Job Role: {scheduleApp.jobDetails?.title}</p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600">Interview Date & Time</label>
                <input
                  type="datetime-local"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition bg-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={scheduleLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 rounded-lg transition shadow-xs"
              >
                {scheduleLoading ? "Booking appointment..." : "Schedule Appointment"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI INTERVIEW QUESTIONS PREP DRAWER */}
      {activePrepCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl border border-slate-100 max-w-xl w-full p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-amber-500 fill-amber-500 animate-pulse" />
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Custom AI Interview prep guide</h3>
                  <p className="text-xs text-indigo-600">Candidate: {activePrepCandidate.seekerDetails?.name}</p>
                </div>
              </div>
              <button
                onClick={() => setActivePrepCandidate(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            {loadingPrep ? (
              <div className="space-y-3 py-6">
                <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4 mx-auto" />
                <div className="h-4 bg-slate-100 rounded animate-pulse w-1/2 mx-auto" />
                <p className="text-xs text-center text-slate-400">Gemini neural analyzer reading qualification details...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Tailored Technical Interview Questions</h4>
                  <ul className="space-y-2 list-decimal list-inside text-xs text-slate-600 pl-1 leading-relaxed">
                    {prepQuestions.map((q, i) => (
                      <li key={i} className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg leading-relaxed">{q}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-50">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600">Interviewer Evaluation Tips</h4>
                  <ul className="space-y-2 list-disc list-inside text-xs text-slate-600 pl-1 leading-relaxed">
                    {prepTips.map((t, i) => (
                      <li key={i} className="bg-amber-50/50 border border-amber-100/30 p-2.5 rounded-lg leading-relaxed">{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setActivePrepCandidate(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs rounded-lg transition"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
