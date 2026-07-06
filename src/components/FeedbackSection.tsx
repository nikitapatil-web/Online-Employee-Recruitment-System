import React, { useState } from "react";
import { MessageSquare, Send, CheckCircle2 } from "lucide-react";

export default function FeedbackSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setError("Please fill out all fields.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit feedback");
      }

      setSuccess(data.message || "Feedback submitted!");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
          <MessageSquare size={20} />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800 text-lg">System Feedback & Support</h3>
          <p className="text-xs text-slate-500">Help us improve your recruitment platform experience</p>
        </div>
      </div>

      {success ? (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-lg flex items-start gap-3 mb-4 border border-emerald-100">
          <CheckCircle2 className="shrink-0 mt-0.5 text-emerald-600" size={18} />
          <div>
            <p className="text-sm font-medium">Thank You!</p>
            <p className="text-xs text-emerald-700/90">{success}</p>
            <button
              onClick={() => setSuccess("")}
              className="mt-2 text-xs font-semibold text-emerald-800 hover:underline"
            >
              Send another feedback
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-xs text-rose-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{error}</p>}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. George Smith"
              className="w-full text-sm rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. george@example.com"
              className="w-full text-sm rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Your Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what you think, report a bug, or suggest a feature..."
              className="w-full text-sm rounded-lg border border-slate-200 p-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Feedback"}
            <Send size={15} />
          </button>
        </form>
      )}
    </div>
  );
}
