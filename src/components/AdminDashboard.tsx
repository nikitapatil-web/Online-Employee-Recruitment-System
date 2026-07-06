import React, { useState, useEffect } from "react";
import { Users, BarChart3, ListCollapse, MessageSquare, Trash2, Plus, Sparkles, Check, Edit, Trash, Download } from "lucide-react";
import { User, Category, Feedback, Analytics } from "../types";

interface AdminDashboardProps {
  currentUser: User;
  onRefreshJobs: () => void;
}

export default function AdminDashboard({ currentUser, onRefreshJobs }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "users" | "categories" | "feedback">("analytics");

  // State managers
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loadingFeeds, setLoadingFeeds] = useState(false);

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  useEffect(() => {
    fetchAnalytics();
    fetchUsers();
    fetchCategories();
    fetchFeedback();
  }, []);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) setAnalytics(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/users");
      if (res.ok) setUsers(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
      const res = await fetch("/api/categories");
      if (res.ok) setCategories(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCats(false);
    }
  };

  const fetchFeedback = async () => {
    setLoadingFeeds(true);
    try {
      const res = await fetch("/api/feedback");
      if (res.ok) setFeedbacks(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingFeeds(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm("Are you absolutely sure you want to delete this user profile? This action is irreversible.")) {
      try {
        const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchUsers();
          fetchAnalytics();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCatName.trim() }),
      });

      if (res.ok) {
        setNewCatName("");
        fetchCategories();
        fetchAnalytics();
        onRefreshJobs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartEditCat = (cat: Category) => {
    setEditCatId(cat.id);
    setEditCatName(cat.name);
  };

  const handleSaveEditCat = async (id: string) => {
    if (!editCatName.trim()) return;
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editCatName.trim() }),
      });

      if (res.ok) {
        setEditCatId(null);
        setEditCatName("");
        fetchCategories();
        fetchAnalytics();
        onRefreshJobs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchCategories();
          fetchAnalytics();
          onRefreshJobs();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleExportSystemReport = () => {
    let reportText = `RECRUITMENT SYSTEM EXECUTIVE REPORT\nGenerated: ${new Date().toLocaleDateString()}\n\n`;
    reportText += `OVERALL METRICS:\n`;
    reportText += `- Total Registered Users: ${analytics?.totalUsers || 0}\n`;
    reportText += `- Total Active Vacancies: ${analytics?.totalJobs || 0}\n`;
    reportText += `- Total Submitted Applications: ${analytics?.totalApplications || 0}\n`;
    reportText += `- System Average AI Overlap Score: ${analytics?.averageAIScore || 0}%\n\n`;

    reportText += `VACANCIES BY CATEGORY:\n`;
    if (analytics?.categoryBreakdown) {
      Object.entries(analytics.categoryBreakdown).forEach(([cat, count]) => {
        reportText += `- ${cat}: ${count} openings\n`;
      });
    }

    const blob = new Blob([reportText], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Recruitment_System_Executive_Report.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Platform Administration</h2>
          <p className="text-xs text-slate-300 mt-1">Audit active profiles, customize industrial sector definitions, monitor customer feedback, and query telemetry.</p>
        </div>
        <div className="bg-white/10 px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-sm self-stretch sm:self-auto text-center border border-white/10">
          Superuser Admin Portal
        </div>
      </div>

      {/* Navigation tab links */}
      <div className="flex border-b border-slate-100 gap-6">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "analytics"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          System Report & Charts
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "users"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Manage Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "categories"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Job Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab("feedback")}
          className={`pb-3 text-sm font-medium border-b-2 transition ${
            activeTab === "feedback"
              ? "border-indigo-600 text-indigo-600 font-semibold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          User Feedbacks ({feedbacks.length})
        </button>
      </div>

      {/* TAB: SYSTEM ANALYTICS & CHARTS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 text-sm">Corporate analytics & metrics</h3>
            {analytics && (
              <button
                onClick={handleExportSystemReport}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition shadow-sm"
              >
                <Download size={14} />
                Generate Executive Report (.txt)
              </button>
            )}
          </div>

          {loadingAnalytics ? (
            <div className="bg-slate-50 border border-slate-100 h-40 rounded-xl animate-pulse" />
          ) : !analytics ? (
            <p className="text-xs text-slate-400">Unable to formulate report diagnostics.</p>
          ) : (
            <>
              {/* Cards Metrics Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Total User Accounts</span>
                  <p className="text-2xl font-black text-slate-800 mt-1">{analytics.totalUsers}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{analytics.totalJobSeekers} Seekers &bull; {analytics.totalRecruiters} Recruiters</p>
                </div>
                <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Active Vacancies</span>
                  <p className="text-2xl font-black text-slate-800 mt-1">{analytics.totalJobs}</p>
                  <p className="text-[10px] text-indigo-600 font-semibold mt-1">Across {analytics.totalCompanies} Brands</p>
                </div>
                <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Submissions Received</span>
                  <p className="text-2xl font-black text-slate-800 mt-1">{analytics.totalApplications}</p>
                  <p className="text-[10px] text-slate-500 mt-1">Awaiting final hiring actions</p>
                </div>
                <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Mean AI Match Grade</span>
                  <p className="text-2xl font-black text-emerald-700 mt-1">{analytics.averageAIScore}%</p>
                  <p className="text-[10px] text-slate-500 mt-1">Overall resume suitability overlap</p>
                </div>
              </div>

              {/* STUNNING CUSTOM REACT-SVG VISUALIZATION CHARTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Chart 1: Jobs per Category (Horizontal bar chart) */}
                <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm space-y-4">
                  <h4 className="font-semibold text-slate-800 text-xs">Job openings per professional sector</h4>
                  <div className="space-y-3 pt-2">
                    {Object.keys(analytics.categoryBreakdown).length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">No jobs posted yet to visualize sector metrics.</p>
                    ) : (
                      Object.entries(analytics.categoryBreakdown).map(([cat, count], i) => {
                        const total = (Object.values(analytics.categoryBreakdown) as number[]).reduce((a, b) => a + b, 0);
                        const percent = total > 0 ? ((count as number) / total) * 100 : 0;
                        return (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-600 font-medium">
                              <span>{cat}</span>
                              <span>{count} jobs ({Math.round(percent)}%)</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${percent}%` }}
                                className="bg-indigo-600 h-full rounded-full"
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Chart 2: Applications Pipeline stages (Interactive block grid) */}
                <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-sm space-y-4">
                  <h4 className="font-semibold text-slate-800 text-xs">Job applications recruitment funnel stages</h4>
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {["applied", "shortlisted", "interviewed", "hired", "rejected"].map((stage, i) => {
                      const count = analytics.statusBreakdown[stage] || 0;
                      const colors = [
                        "bg-blue-50 text-blue-700 border-blue-100",
                        "bg-indigo-50 text-indigo-700 border-indigo-100",
                        "bg-amber-50 text-amber-700 border-amber-100",
                        "bg-emerald-50 text-emerald-700 border-emerald-100",
                        "bg-rose-50 text-rose-700 border-rose-100"
                      ];
                      return (
                        <div key={i} className={`p-4 rounded-xl border text-center flex flex-col justify-center items-center ${colors[i % colors.length]}`}>
                          <span className="text-xs font-bold uppercase tracking-wider">{stage}</span>
                          <span className="text-xl font-extrabold mt-1">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      )}

      {/* TAB: MANAGE USERS */}
      {activeTab === "users" && (
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-800 text-sm">System accounts</h3>
          
          {loadingUsers ? (
            <div className="bg-slate-50 h-24 rounded-xl animate-pulse" />
          ) : users.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No user accounts found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase">
                    <th className="py-2.5">Name</th>
                    <th className="py-2.5">Email</th>
                    <th className="py-2.5">Role</th>
                    <th className="py-2.5">Headline / Skills</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-600">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-semibold text-slate-800">{user.name}</td>
                      <td className="py-3">{user.email}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border uppercase ${
                          user.role === "admin"
                            ? "bg-slate-100 text-slate-800 border-slate-200"
                            : user.role === "recruiter"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : "bg-indigo-50 text-indigo-700 border-indigo-100"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 max-w-xs truncate">
                        {user.role === "jobseeker" ? (
                          <>
                            <span className="font-medium text-slate-700">{user.title || "Applicant"}</span>
                            {user.skills?.length > 0 && (
                              <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.skills.join(", ")}</p>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-400">n/a</span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {user.id !== currentUser.id && user.id !== "u-admin" ? (
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition"
                            title="Delete Account"
                          >
                            <Trash2 size={13} />
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold px-2">Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: JOB CATEGORIES */}
      {activeTab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Create category card */}
          <div className="lg:col-span-1 bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4 self-start">
            <h3 className="font-semibold text-slate-800 text-sm">Add New Sector Category</h3>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600">Category Name</label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Cybersecurity"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 rounded-lg transition shadow-xs flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> Add Category
              </button>
            </form>
          </div>

          {/* List categories */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm">Configured Industrial Categories</h3>

            {loadingCats ? (
              <div className="bg-slate-50 h-20 rounded-xl animate-pulse" />
            ) : categories.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No categories configured.</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {categories.map((cat) => (
                  <div key={cat.id} className="py-2.5 flex justify-between items-center gap-4 text-xs">
                    {editCatId === cat.id ? (
                      <div className="flex items-center gap-2 w-full max-w-sm">
                        <input
                          type="text"
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          className="text-xs rounded border border-slate-200 px-2 py-1 focus:border-indigo-500 outline-none w-full"
                        />
                        <button
                          onClick={() => handleSaveEditCat(cat.id)}
                          className="p-1 bg-emerald-500 text-white rounded hover:bg-emerald-600 transition shrink-0"
                        >
                          <Check size={14} />
                        </button>
                      </div>
                    ) : (
                      <span className="font-semibold text-slate-800">{cat.name}</span>
                    )}

                    <div className="flex items-center gap-1">
                      {editCatId !== cat.id && (
                        <button
                          onClick={() => handleStartEditCat(cat)}
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded transition"
                          title="Rename Category"
                        >
                          <Edit size={13} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                        title="Delete Category"
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB: VIEW FEEDBACKS */}
      {activeTab === "feedback" && (
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-800 text-sm">Incoming messages and feedback</h3>

          {loadingFeeds ? (
            <div className="bg-slate-50 h-20 rounded-xl animate-pulse" />
          ) : feedbacks.length === 0 ? (
            <div className="text-center py-6 text-slate-400">
              <MessageSquare className="mx-auto text-slate-300 mb-2" size={24} />
              <p className="text-xs font-semibold">No feedback messages yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {feedbacks.map((f) => (
                <div key={f.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">{f.name}</h4>
                      <p className="text-[10px] text-slate-400">{f.email} &bull; Received {new Date(f.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed italic whitespace-pre-line">&ldquo;{f.message}&rdquo;</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
