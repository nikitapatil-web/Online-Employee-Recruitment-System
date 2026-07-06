export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "recruiter" | "jobseeker";
}

export interface Profile {
  userId: string;
  title: string;
  bio: string;
  skills: string[];
  experience: string;
  education: string;
  resumeText: string;
  savedJobs: string[];
  appliedJobs: {
    jobId: string;
    status: string;
    appliedAt: string;
    aiScreeningScore: number;
    interviewScheduled: string | null;
  }[];
}

export interface Company {
  id: string;
  name: string;
  logo: string;
  industry: string;
  description: string;
  website: string;
  location: string;
  recruiterId: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  location: string;
  salary: string;
  type: string;
  category: string;
  companyId: string;
  recruiterId: string;
  status: "open" | "closed";
  createdAt: string;
  company?: Company;
}

export interface Application {
  id: string;
  jobId: string;
  jobseekerId: string;
  resumeText: string;
  status: "applied" | "shortlisted" | "interviewed" | "rejected" | "hired";
  appliedAt: string;
  aiScore: number;
  aiAnalysis: {
    score: number;
    matchedSkills: string[];
    missingSkills: string[];
    summary: string;
    recommendation: string;
  };
  interviewDate: string | null;
  feedback: string | null;
  jobDetails?: Job | null;
  seekerDetails?: {
    name: string;
    email: string;
    title: string;
    skills: string[];
  } | null;
}

export interface Category {
  id: string;
  name: string;
}

export interface Feedback {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface Analytics {
  totalUsers: number;
  totalJobSeekers: number;
  totalRecruiters: number;
  totalJobs: number;
  totalCompanies: number;
  totalApplications: number;
  categoryBreakdown: { [key: string]: number };
  statusBreakdown: { [key: string]: number };
  averageAIScore: number;
}
