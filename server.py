import os
import json
import time
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv()

app = Flask(__name__)
# Enable CORS for frontend API calls
CORS(app)

DB_FILE = os.path.join(os.getcwd(), "db.json")

def load_db():
    if not os.path.exists(DB_FILE):
        initial_data = {
            "users": [
                { "id": "u-admin", "email": "admin@recruitment.com", "password": "admin", "name": "System Admin", "role": "admin" },
                { "id": "u-rec1", "email": "recruiter@technova.com", "password": "password", "name": "Sarah Jenkins", "role": "recruiter" },
                { "id": "u-seeker1", "email": "seeker@gmail.com", "password": "password", "name": "Alex Rivers", "role": "jobseeker" }
            ],
            "profiles": [
                {
                    "userId": "u-seeker1",
                    "title": "Frontend Developer",
                    "bio": "Passionate Frontend Developer with 2+ years of experience building responsive React apps.",
                    "skills": ["React", "JavaScript", "TypeScript", "Tailwind CSS", "HTML5", "CSS3", "Git"],
                    "experience": "Frontend Developer at WebLabs (2024-Present)\n- Built interactive dashboards and increased load speed by 35%.\n- Maintained code reusable React components.",
                    "education": "B.S. in Computer Science - State University (2020-2024)",
                    "resumeText": "ALEX RIVERS\nFrontend Developer\nEmail: alex@example.com | Phone: 123-456-7890\n\nSUMMARY\nMotivated React developer with a strong focus on responsive UI/UX and Tailwind CSS.\n\nSKILLS\nReact, TypeScript, CSS3, JavaScript, Git, Responsive Design, Bootstrap\n\nEXPERIENCE\nWebLabs - React Developer (1 year)\n- Developed client landing pages.\n- Implemented Tailwind utility systems.",
                    "savedJobs": ["job-1"],
                    "appliedJobs": [
                        { "jobId": "job-1", "status": "applied", "appliedAt": "2026-07-01T10:00:00.000Z", "aiScreeningScore": 85, "interviewScheduled": None }
                    ]
                }
            ],
            "companies": [
                {
                    "id": "comp-1",
                    "name": "TechNova Solutions",
                    "logo": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=60",
                    "industry": "Technology & Software",
                    "description": "TechNova Solutions is a leading software consultancy specializing in enterprise web architectures, cloud engineering, and custom AI product integrations.",
                    "website": "https://technova.io",
                    "location": "San Francisco, CA",
                    "recruiterId": "u-rec1"
                },
                {
                    "id": "comp-2",
                    "name": "Zenith Retail",
                    "logo": "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=150&auto=format&fit=crop&q=60",
                    "industry": "Retail & E-commerce",
                    "description": "Global e-commerce platform serving over 50 million monthly active users with smart shipping and headless storefront technologies.",
                    "website": "https://zenithretail.com",
                    "location": "New York, NY",
                    "recruiterId": "u-rec1"
                }
            ],
            "jobs": [
                {
                    "id": "job-1",
                    "title": "Senior Full-Stack React & Node Developer",
                    "description": "We are looking for a Senior Developer to join our core architecture team. You will lead the development of high-availability internal control panels and state-of-the-art client dashboards.",
                    "requirements": ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "PostgreSQL", "REST APIs"],
                    "location": "San Francisco, CA (Hybrid)",
                    "salary": "$120,000 - $145,000",
                    "type": "Full-time",
                    "category": "Software Development",
                    "companyId": "comp-1",
                    "recruiterId": "u-rec1",
                    "status": "open",
                    "createdAt": "2026-06-15T08:30:00.000Z"
                },
                {
                    "id": "job-2",
                    "title": "Product Marketing Specialist",
                    "description": "Join our marketing squadron to craft persuasive campaigns, write technical blogs, manage high-impact product launches, and interact with early-stage enterprise customers.",
                    "requirements": ["SEO", "Copywriting", "Google Analytics", "Product Marketing", "HubSpot"],
                    "location": "New York, NY",
                    "salary": "$80,000 - $95,000",
                    "type": "Full-time",
                    "category": "Marketing & Sales",
                    "companyId": "comp-2",
                    "recruiterId": "u-rec1",
                    "status": "open",
                    "createdAt": "2026-06-28T14:15:00.000Z"
                },
                {
                    "id": "job-3",
                    "title": "Junior Data Analyst",
                    "description": "Great entry-level opportunity to work alongside senior data scientists. You will clean datasets, formulate automated SQL reporting pipelines, and construct Tableau visualizations.",
                    "requirements": ["SQL", "Python", "Tableau", "Excel", "Data Cleansing"],
                    "location": "Remote (US)",
                    "salary": "$65,000 - $75,000",
                    "type": "Full-time",
                    "category": "Data & Analytics",
                    "companyId": "comp-1",
                    "recruiterId": "u-rec1",
                    "status": "open",
                    "createdAt": "2026-07-02T11:00:00.000Z"
                }
            ],
            "applications": [
                {
                    "id": "app-1",
                    "jobId": "job-1",
                    "jobseekerId": "u-seeker1",
                    "resumeText": "ALEX RIVERS\nFrontend Developer\nEmail: alex@example.com | Phone: 123-456-7890\n\nSUMMARY\nMotivated React developer with a strong focus on responsive UI/UX and Tailwind CSS.\n\nSKILLS\nReact, TypeScript, CSS3, JavaScript, Git, Responsive Design, Bootstrap\n\nEXPERIENCE\nWebLabs - React Developer (1 year)\n- Developed client landing pages.\n- Implemented Tailwind utility systems.",
                    "status": "applied",
                    "appliedAt": "2026-07-01T10:00:00.000Z",
                    "aiScore": 85,
                    "aiAnalysis": {
                        "score": 85,
                        "matchedSkills": ["React", "TypeScript", "JavaScript", "Tailwind CSS"],
                        "missingSkills": ["Node.js", "Express", "PostgreSQL"],
                        "summary": "Strong frontend match with excellent React and TypeScript fundamentals. Lacks backend Express and PostgreSQL experience required for the full-stack role, but possesses high teachability index.",
                        "recommendation": "Interview"
                    },
                    "interviewDate": None,
                    "feedback": None
                }
            ],
            "categories": [
                { "id": "cat-1", "name": "Software Development" },
                { "id": "cat-2", "name": "Marketing & Sales" },
                { "id": "cat-3", "name": "Data & Analytics" },
                { "id": "cat-4", "name": "Human Resources" },
                { "id": "cat-5", "name": "Finance & Accounting" }
            ],
            "feedbacks": [
                { "id": "feed-1", "name": "George Mason", "email": "george@example.com", "message": "Incredible recruitment layout! The AI screening gave me constructive skill gap feedback.", "createdAt": "2026-07-05T09:30:00.000Z" }
            ]
        }
        with open(DB_FILE, "w", encoding="utf-8") as f:
            json.dump(initial_data, f, indent=2)
        return initial_data
    with open(DB_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            # Fallback if file gets corrupted
            return {}

def save_db(data):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

# Initialize Gemini Client
ai_client = None
if os.environ.get("GEMINI_API_KEY"):
    try:
        ai_client = genai.Client(
            api_key=os.environ.get("GEMINI_API_KEY"),
            http_options={"headers": {"User-Agent": "aistudio-build"}}
        )
    except Exception as e:
        print(f"Failed to initialize Gemini Client: {e}")
else:
    print("Warning: GEMINI_API_KEY environment variable is not defined. AI features will run in mock mode.")


# Define Pydantic response schemas for Gemini structured outputs
class AIScreeningResult(BaseModel):
    score: int = Field(description="Match percentage score from 0 to 100 based on technical qualifications.")
    matchedSkills: list[str] = Field(description="Skills present in the resume that correspond to job requirements.")
    missingSkills: list[str] = Field(description="Skills required by the job but missing or weak in the resume.")
    summary: str = Field(description="A detailed technical evaluation summary of candidate fit.")
    recommendation: str = Field(description="Hiring status recommendation: Shortlist, Interview, Hold, or Reject.")

class RecommendedJobItem(BaseModel):
    jobId: str = Field(description="The unique identifier of the recommended job.")
    matchScore: int = Field(description="The match score out of 100.")
    explanation: str = Field(description="Brief explanation of why this job matches the user's skills.")

class RecommendedJobsResult(BaseModel):
    recommendations: list[RecommendedJobItem] = Field(description="List of AI recommended jobs.")

class InterviewPrepResult(BaseModel):
    questions: list[str] = Field(description="3 challenging technical interview questions customized specifically to candidate profile and job.")
    tips: list[str] = Field(description="2 tactical preparation tips tailored specifically to the candidate and job.")

# --- API ROUTES ---

# Authentication APIs
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")
    name = data.get("name")
    role = data.get("role")

    if not email or not password or not name or not role:
        return jsonify({ "error": "All registration fields are required." }), 400

    db = load_db()
    existing = next((u for u in db.get("users", []) if u.get("email", "").lower() == email.lower()), None)
    if existing:
        return jsonify({ "error": "Email is already registered." }), 400

    user_id = f"u-{int(time.time() * 1000)}"
    new_user = { "id": user_id, "email": email.lower(), "password": password, "name": name, "role": role }
    db.setdefault("users", []).append(new_user)

    if role == "jobseeker":
        db.setdefault("profiles", []).append({
            "userId": user_id,
            "title": "",
            "bio": "",
            "skills": [],
            "experience": "",
            "education": "",
            "resumeText": "",
            "savedJobs": [],
            "appliedJobs": []
        })

    save_db(db)
    return jsonify({ "message": "Registration successful!", "user": { "id": user_id, "email": email, "name": name, "role": role } }), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({ "error": "Email and password are required." }), 400

    db = load_db()
    user = next((u for u in db.get("users", []) if u.get("email", "").lower() == email.lower() and u.get("password") == password), None)
    if not user:
        return jsonify({ "error": "Invalid email or password credentials." }), 401

    return jsonify({ "message": "Login successful!", "user": { "id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"] } })

# Profile APIs
@app.route("/api/profile/<user_id>", methods=["GET"])
def get_profile(user_id):
    db = load_db()
    profile = next((p for p in db.get("profiles", []) if p.get("userId") == user_id), None)
    if not profile:
        user = next((u for u in db.get("users", []) if u.get("id") == user_id), None)
        if user and user.get("role") == "jobseeker":
            new_profile = {
                "userId": user_id,
                "title": "",
                "bio": "",
                "skills": [],
                "experience": "",
                "education": "",
                "resumeText": "",
                "savedJobs": [],
                "appliedJobs": []
            }
            db.setdefault("profiles", []).append(new_profile)
            save_db(db)
            return jsonify(new_profile)
        return jsonify({ "error": "Profile not found." }), 404
    return jsonify(profile)

@app.route("/api/profile/<user_id>", methods=["PUT"])
def update_profile(user_id):
    data = request.json or {}
    db = load_db()
    profiles = db.get("profiles", [])
    profile_idx = next((i for i, p in enumerate(profiles) if p.get("userId") == user_id), None)
    if profile_idx is None:
        return jsonify({ "error": "Profile not found." }), 404

    curr = profiles[profile_idx]
    updated_profile = {
        "userId": user_id,
        "title": data.get("title", curr.get("title", "")),
        "bio": data.get("bio", curr.get("bio", "")),
        "skills": data.get("skills", curr.get("skills", [])),
        "experience": data.get("experience", curr.get("experience", "")),
        "education": data.get("education", curr.get("education", "")),
        "resumeText": data.get("resumeText", curr.get("resumeText", "")),
        "savedJobs": curr.get("savedJobs", []),
        "appliedJobs": curr.get("appliedJobs", [])
    }
    profiles[profile_idx] = updated_profile
    db["profiles"] = profiles
    save_db(db)
    return jsonify({ "message": "Profile updated successfully!", "profile": updated_profile })

# Companies APIs
@app.route("/api/companies", methods=["GET"])
def get_companies():
    recruiter_id = request.args.get("recruiterId")
    db = load_db()
    companies = db.get("companies", [])
    if recruiter_id:
        companies = [c for c in companies if c.get("recruiterId") == recruiter_id]
    return jsonify(companies)

@app.route("/api/companies", methods=["POST"])
def create_company():
    data = request.json or {}
    name = data.get("name")
    industry = data.get("industry")
    recruiter_id = data.get("recruiterId")

    if not name or not industry or not recruiter_id:
        return jsonify({ "error": "Company name, industry, and recruiterId are required." }), 400

    db = load_db()
    company_id = f"comp-{int(time.time() * 1000)}"
    new_comp = {
        "id": company_id,
        "name": name,
        "logo": data.get("logo") or "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150&auto=format&fit=crop&q=60",
        "industry": industry,
        "description": data.get("description") or "",
        "website": data.get("website") or "",
        "location": data.get("location") or "",
        "recruiterId": recruiter_id
    }
    db.setdefault("companies", []).append(new_comp)
    save_db(db)
    return jsonify({ "message": "Company profile created!", "company": new_comp }), 201

@app.route("/api/companies/<comp_id>", methods=["PUT"])
def update_company(comp_id):
    data = request.json or {}
    db = load_db()
    companies = db.get("companies", [])
    comp_idx = next((i for i, c in enumerate(companies) if c.get("id") == comp_id), None)
    if comp_idx is None:
        return jsonify({ "error": "Company not found." }), 404

    curr = companies[comp_idx]
    updated_comp = {
        **curr,
        "name": data.get("name", curr.get("name")),
        "logo": data.get("logo", curr.get("logo")),
        "industry": data.get("industry", curr.get("industry")),
        "description": data.get("description", curr.get("description")),
        "website": data.get("website", curr.get("website")),
        "location": data.get("location", curr.get("location"))
    }
    companies[comp_idx] = updated_comp
    db["companies"] = companies
    save_db(db)
    return jsonify({ "message": "Company updated!", "company": updated_comp })

# Jobs APIs
@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    db = load_db()
    jobs = db.get("jobs", [])

    search = request.args.get("search")
    category = request.args.get("category")
    location = request.args.get("location")
    job_type = request.args.get("type")
    company_id = request.args.get("companyId")
    recruiter_id = request.args.get("recruiterId")

    filtered = []
    for j in jobs:
        if search and not (search.lower() in j.get("title", "").lower() or search.lower() in j.get("description", "").lower()):
            continue
        if category and j.get("category") != category:
            continue
        if location and location.lower() not in j.get("location", "").lower():
            continue
        if job_type and j.get("type") != job_type:
            continue
        if company_id and j.get("companyId") != company_id:
            continue
        if recruiter_id and j.get("recruiterId") != recruiter_id:
            continue
        filtered.append(j)

    # Attach company details
    companies = db.get("companies", [])
    result = []
    for j in filtered:
        company = next((c for c in companies if c.get("id") == j.get("companyId")), None)
        result.append({ **j, "company": company })

    return jsonify(result)

@app.route("/api/jobs", methods=["POST"])
def create_job():
    data = request.json or {}
    title = data.get("title")
    description = data.get("description")
    category = data.get("category")
    company_id = data.get("companyId")
    recruiter_id = data.get("recruiterId")

    if not title or not description or not category or not company_id or not recruiter_id:
        return jsonify({ "error": "Missing required fields for job creation." }), 400

    requirements = data.get("requirements") or []
    if not isinstance(requirements, list):
        requirements = [requirements]

    db = load_db()
    new_job = {
        "id": f"job-{int(time.time() * 1000)}",
        "title": title,
        "description": description,
        "requirements": requirements,
        "location": data.get("location") or "Remote",
        "salary": data.get("salary") or "Not disclosed",
        "type": data.get("type") or "Full-time",
        "category": category,
        "companyId": company_id,
        "recruiterId": recruiter_id,
        "status": "open",
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime())
    }
    db.setdefault("jobs", []).insert(0, new_job)
    save_db(db)
    return jsonify({ "message": "Job opening created successfully!", "job": new_job }), 201

@app.route("/api/jobs/<job_id>", methods=["PUT"])
def update_job(job_id):
    data = request.json or {}
    db = load_db()
    jobs = db.get("jobs", [])
    job_idx = next((i for i, j in enumerate(jobs) if j.get("id") == job_id), None)
    if job_idx is None:
        return jsonify({ "error": "Job listing not found." }), 404

    curr = jobs[job_idx]
    updated_job = {
        **curr,
        "title": data.get("title", curr.get("title")),
        "description": data.get("description", curr.get("description")),
        "requirements": data.get("requirements", curr.get("requirements")),
        "location": data.get("location", curr.get("location")),
        "salary": data.get("salary", curr.get("salary")),
        "type": data.get("type", curr.get("type")),
        "category": data.get("category", curr.get("category")),
        "status": data.get("status", curr.get("status"))
    }
    jobs[job_idx] = updated_job
    db["jobs"] = jobs
    save_db(db)
    return jsonify({ "message": "Job updated!", "job": updated_job })

@app.route("/api/jobs/<job_id>", methods=["DELETE"])
def delete_job(job_id):
    db = load_db()
    jobs = db.get("jobs", [])
    filtered = [j for j in jobs if j.get("id") != job_id]
    if len(filtered) == len(jobs):
        return jsonify({ "error": "Job not found." }), 404
    db["jobs"] = filtered
    save_db(db)
    return jsonify({ "message": "Job deleted successfully!" })

@app.route("/api/jobs/<job_id>/save", methods=["POST"])
def save_job(job_id):
    data = request.json or {}
    user_id = data.get("userId")
    if not user_id:
        return jsonify({ "error": "userId is required." }), 400

    db = load_db()
    profiles = db.get("profiles", [])
    profile_idx = next((i for i, p in enumerate(profiles) if p.get("userId") == user_id), None)
    if profile_idx is None:
        return jsonify({ "error": "Profile not found." }), 404

    # Verify job exists
    job_exists = any(j.get("id") == job_id for j in db.get("jobs", []))
    if not job_exists:
        return jsonify({ "error": "Job not found." }), 404

    profile = profiles[profile_idx]
    saved_jobs = profile.setdefault("savedJobs", [])
    if job_id not in saved_jobs:
        saved_jobs.append(job_id)
    else:
        saved_jobs.remove(job_id)

    db["profiles"] = profiles
    save_db(db)
    return jsonify({ "message": "Saved jobs updated!", "savedJobs": saved_jobs })

# Applications APIs (with AI integration)
@app.route("/api/applications", methods=["POST"])
def apply_job():
    data = request.json or {}
    job_id = data.get("jobId")
    jobseeker_id = data.get("jobseekerId")
    resume_text = data.get("resumeText")

    if not job_id or not jobseeker_id or not resume_text:
        return jsonify({ "error": "jobId, jobseekerId, and resumeText are required." }), 400

    db = load_db()
    job = next((j for j in db.get("jobs", []) if j.get("id") == job_id), None)
    if not job:
        return jsonify({ "error": "Job not found." }), 404

    seeker = next((u for u in db.get("users", []) if u.get("id") == jobseeker_id), None)
    if not seeker:
        return jsonify({ "error": "Job seeker user not found." }), 404

    # Check for existing application
    existing_app = next((a for a in db.get("applications", []) if a.get("jobId") == job_id and a.get("jobseekerId") == jobseeker_id), None)
    if existing_app:
        return jsonify({ "error": "You have already applied for this vacancy." }), 400

    # Default heuristic metrics fallback
    r_text = resume_text.lower()
    matched = [req for req in job.get("requirements", []) if req.lower() in r_text]
    missing = [req for req in job.get("requirements", []) if req.lower() not in r_text]
    fallback_score = round((len(matched) / max(1, len(job.get("requirements", [])))) * 100)

    ai_result = {
        "score": fallback_score or 50,
        "matchedSkills": matched,
        "missingSkills": missing,
        "summary": f"Local matching completed. Matched {len(matched)} out of {len(job.get('requirements', []))} required skills. Setup your Gemini API Key in secrets to enable true deep-learning AI screening.",
        "recommendation": "Interview" if fallback_score > 75 else "Shortlist" if fallback_score > 50 else "Hold"
    }

    if ai_client:
        try:
            prompt = f"""Screen the following resume for the job vacancy described below:
            
JOB TITLE: {job.get('title')}
JOB DESCRIPTION: {job.get('description')}
JOB REQUIREMENTS: {", ".join(job.get('requirements', []))}

RESUME:
{resume_text}

Analyze how well the resume matches the job requirements. Estimate a matching score from 0 to 100, list matched skills, list missing skills that the job requires but are absent or weak in the resume, write a 2-3 sentence technical summary of the fit, and recommend a hiring pipeline step: "Shortlist", "Interview", "Hold", or "Reject"."""

            response = ai_client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AIScreeningResult,
                )
            )
            if response and response.text:
                parsed = json.loads(response.text.strip())
                ai_result = parsed
        except Exception as e:
            print(f"Gemini resume screening failed, utilizing fallback processing: {e}")

    app_id = f"app-{int(time.time() * 1000)}"
    new_app = {
        "id": app_id,
        "jobId": job_id,
        "jobseekerId": jobseeker_id,
        "resumeText": resume_text,
        "status": "shortlisted" if ai_result.get("score", 0) > 75 else "applied",
        "appliedAt": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime()),
        "aiScore": ai_result.get("score"),
        "aiAnalysis": ai_result,
        "interviewDate": None,
        "feedback": None
    }

    db.setdefault("applications", []).insert(0, new_app)

    # Sync to profile appliedJobs
    profiles = db.get("profiles", [])
    profile_idx = next((i for i, p in enumerate(profiles) if p.get("userId") == jobseeker_id), None)
    if profile_idx is not None:
        applied_jobs = profiles[profile_idx].setdefault("appliedJobs", [])
        applied_jobs.append({
            "jobId": job_id,
            "status": new_app["status"],
            "appliedAt": new_app["appliedAt"],
            "aiScreeningScore": new_app["aiScore"],
            "interviewScheduled": None
        })

    save_db(db)
    return jsonify({ "message": "Application submitted successfully!", "application": new_app }), 201

@app.route("/api/applications", methods=["GET"])
def get_applications():
    db = load_db()
    applications = db.get("applications", [])

    jobseeker_id = request.args.get("jobseekerId")
    recruiter_id = request.args.get("recruiterId")
    job_id = request.args.get("jobId")

    filtered = []
    if jobseeker_id:
        filtered = [a for a in applications if a.get("jobseekerId") == jobseeker_id]
    elif job_id:
        filtered = [a for a in applications if a.get("jobId") == job_id]
    elif recruiter_id:
        recruiter_jobs = [j.get("id") for j in db.get("jobs", []) if j.get("recruiterId") == recruiter_id]
        filtered = [a for a in applications if a.get("jobId") in recruiter_jobs]
    else:
        filtered = applications

    # Hydrate relationships
    result = []
    companies = db.get("companies", [])
    users = db.get("users", [])
    profiles = db.get("profiles", [])

    for app_item in filtered:
        job = next((j for j in db.get("jobs", []) if j.get("id") == app_item.get("jobId")), None)
        company = None
        if job:
            company = next((c for c in companies if c.get("id") == job.get("companyId")), None)
            job = { **job, "company": company }

        seeker = next((u for u in users if u.get("id") == app_item.get("jobseekerId")), None)
        seeker_profile = next((p for p in profiles if p.get("userId") == app_item.get("jobseekerId")), None)

        result.append({
            **app_item,
            "jobDetails": job,
            "seekerDetails": {
                "name": seeker["name"] if seeker else "Unknown Applicant",
                "email": seeker["email"] if seeker else "",
                "title": seeker_profile.get("title") if seeker_profile else "Applicant",
                "skills": seeker_profile.get("skills") if seeker_profile else []
            } if seeker else None
        })

    return jsonify(result)

@app.route("/api/applications/<app_id>", methods=["PUT"])
def update_application(app_id):
    data = request.json or {}
    db = load_db()
    applications = db.get("applications", [])
    app_idx = next((i for i, a in enumerate(applications) if a.get("id") == app_id), None)
    if app_idx is None:
        return jsonify({ "error": "Application not found." }), 404

    application = applications[app_idx]
    status = data.get("status")
    interview_date = data.get("interviewDate")
    feedback = data.get("feedback")

    if status:
        application["status"] = status
    if interview_date is not None:
        application["interviewDate"] = interview_date
    if feedback is not None:
        application["feedback"] = feedback

    # Sync back to Seeker Profile's appliedJobs
    profiles = db.get("profiles", [])
    profile_idx = next((i for i, p in enumerate(profiles) if p.get("userId") == application.get("jobseekerId")), None)
    if profile_idx is not None:
        applied_jobs = profiles[profile_idx].get("appliedJobs", [])
        job_app = next((j for j in applied_jobs if j.get("jobId") == application.get("jobId")), None)
        if job_app:
            if status:
                job_app["status"] = status
            if interview_date:
                job_app["interviewScheduled"] = interview_date

    save_db(db)
    return jsonify({ "message": "Application pipeline updated!", "application": application })

# Categories APIs
@app.route("/api/categories", methods=["GET"])
def get_categories():
    db = load_db()
    return jsonify(db.get("categories", []))

@app.route("/api/categories", methods=["POST"])
def create_category():
    data = request.json or {}
    name = data.get("name")
    if not name:
        return jsonify({ "error": "Category name is required." }), 400

    db = load_db()
    new_cat = { "id": f"cat-{int(time.time() * 1000)}", "name": name }
    db.setdefault("categories", []).append(new_cat)
    save_db(db)
    return jsonify({ "message": "Category added successfully!", "category": new_cat }), 201

@app.route("/api/categories/<cat_id>", methods=["PUT"])
def update_category(cat_id):
    data = request.json or {}
    db = load_db()
    categories = db.get("categories", [])
    cat = next((c for c in categories if c.get("id") == cat_id), None)
    if not cat:
        return jsonify({ "error": "Category not found." }), 404

    cat["name"] = data.get("name") or cat["name"]
    save_db(db)
    return jsonify({ "message": "Category updated!", "category": cat })

@app.route("/api/categories/<cat_id>", methods=["DELETE"])
def delete_category(cat_id):
    db = load_db()
    categories = db.get("categories", [])
    filtered = [c for c in categories if c.get("id") != cat_id]
    if len(filtered) == len(categories):
        return jsonify({ "error": "Category not found." }), 404
    db["categories"] = filtered
    save_db(db)
    return jsonify({ "message": "Category deleted." })

# Feedback APIs
@app.route("/api/feedback", methods=["GET"])
def get_feedback():
    db = load_db()
    return jsonify(db.get("feedbacks", []))

@app.route("/api/feedback", methods=["POST"])
def submit_feedback():
    data = request.json or {}
    name = data.get("name")
    email = data.get("email")
    message = data.get("message")

    if not name or not email or not message:
        return jsonify({ "error": "All feedback fields are required." }), 400

    db = load_db()
    feedback = {
        "id": f"feed-{int(time.time() * 1000)}",
        "name": name,
        "email": email,
        "message": message,
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime())
    }
    db.setdefault("feedbacks", []).insert(0, feedback)
    save_db(db)
    return jsonify({ "message": "Thank you! Your feedback has been received.", "feedback": feedback }), 201

# User Management APIs (Admin Only)
@app.route("/api/users", methods=["GET"])
def get_users():
    db = load_db()
    profiles = db.get("profiles", [])
    result = []
    for u in db.get("users", []):
        prof = next((p for p in profiles if p.get("userId") == u.get("id")), None)
        result.append({
            "id": u.get("id"),
            "email": u.get("email"),
            "name": u.get("name"),
            "role": u.get("role"),
            "title": prof.get("title") if prof else "",
            "skills": prof.get("skills") if prof else []
        })
    return jsonify(result)

@app.route("/api/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    db = load_db()
    db["users"] = [u for u in db.get("users", []) if u.get("id") != user_id]
    db["profiles"] = [p for p in db.get("profiles", []) if p.get("userId") != user_id]
    save_db(db)
    return jsonify({ "message": "User deleted successfully." })

# Analytics APIs
@app.route("/api/analytics", methods=["GET"])
def get_analytics():
    db = load_db()
    users = db.get("users", [])
    jobs = db.get("jobs", [])
    companies = db.get("companies", [])
    applications = db.get("applications", [])

    total_users = len(users)
    total_seekers = len([u for u in users if u.get("role") == "jobseeker"])
    total_recruiters = len([u for u in users if u.get("role") == "recruiter"])
    total_jobs = len(jobs)
    total_companies = len(companies)
    total_applications = len(applications)

    # Breakdown by categories
    category_breakdown = {}
    for j in jobs:
        cat = j.get("category", "Uncategorized")
        category_breakdown[cat] = category_breakdown.get(cat, 0) + 1

    # Breakdown by status
    status_breakdown = {}
    for a in applications:
        status = a.get("status", "applied")
        status_breakdown[status] = status_breakdown.get(status, 0) + 1

    # Average AI Match Score
    scores = [a.get("aiScore") for a in applications if a.get("aiScore") is not None]
    avg_score = round(sum(scores) / len(scores)) if scores else 0

    return jsonify({
        "totalUsers": total_users,
        "totalJobSeekers": total_seekers,
        "totalRecruiters": total_recruiters,
        "totalJobs": total_jobs,
        "totalCompanies": total_companies,
        "totalApplications": total_applications,
        "categoryBreakdown": category_breakdown,
        "statusBreakdown": status_breakdown,
        "averageAIScore": avg_score
    })

# AI Job Matcher Recommendations (Skills Match)
@app.route("/api/ai/match-skills", methods=["POST"])
def match_skills():
    data = request.json or {}
    user_id = data.get("userId")
    if not user_id:
        return jsonify({ "error": "userId is required." }), 400

    db = load_db()
    profile = next((p for p in db.get("profiles", []) if p.get("userId") == user_id), None)
    if not profile:
        return jsonify({ "error": "Profile not found." }), 404

    skills = profile.get("skills") or []
    if not skills:
        return jsonify({ "recommendations": [], "message": "Add some skills to your profile first to get AI-powered job recommendations!" })

    open_jobs = [j for j in db.get("jobs", []) if j.get("status") == "open"]

    # Basic local heuristic matching (fallback)
    local_recs = []
    companies = db.get("companies", [])
    for job in open_jobs:
        company = next((c for c in companies if c.get("id") == job.get("companyId")), None)
        matched_reqs = [r for r in job.get("requirements", []) if any(s.lower() == r.lower() for s in skills)]
        score = round((len(matched_reqs) / max(1, len(job.get("requirements", [])))) * 100)
        local_recs.append({
            "job": { **job, "company": company },
            "matchScore": score or 30,
            "explanation": f"Matches skills: {', '.join(matched_reqs) if matched_reqs else 'None yet'}. Add more corresponding skills to boost recommendation rating."
        })
    local_recs.sort(key=lambda r: r["matchScore"], reverse=True)
    local_recs = local_recs[:3]

    if not ai_client:
        return jsonify({ "recommendations": local_recs, "note": "Using local heuristic algorithm. Set GEMINI_API_KEY to activate deep neural analysis." })

    try:
        # Construct simplified job catalog for prompt
        jobs_summary = []
        for j in open_jobs:
            jobs_summary.append(f"ID: {j['id']} | Title: {j['title']} | Requirements: {', '.join(j.get('requirements', []))} | Description: {j.get('description', '')[:100]}...")
        
        prompt = f"""Formulate AI job recommendations for a user with the following skills: {", ".join(skills)}.
Available jobs listings:
{chr(10).join(jobs_summary)}

Return a recommendation JSON containing scores out of 100 and brief custom explanations explaining why these specific vacancies match their current skills and experience."""

        response = ai_client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RecommendedJobsResult,
            )
        )

        if response and response.text:
            parsed = json.loads(response.text.strip())
            ai_recs = []
            for item in parsed.get("recommendations", []):
                job = next((j for j in open_jobs if j.get("id") == item.get("jobId")), None)
                if job:
                    company = next((c for c in companies if c.get("id") == job.get("companyId")), None)
                    ai_recs.append({
                        "job": { **job, "company": company },
                        "matchScore": item.get("matchScore", 50),
                        "explanation": item.get("explanation", "Matches your skill set.")
                    })
            if ai_recs:
                return jsonify({ "recommendations": ai_recs })
    except Exception as e:
        print(f"Gemini Match Skills Error: {e}")

    # Fallback response
    return jsonify({ "recommendations": local_recs })

# AI Interview Preparation Advisor
@app.route("/api/ai/interview-prep", methods=["POST"])
def interview_prep():
    data = request.json or {}
    job_id = data.get("jobId")
    candidate_id = data.get("candidateId")

    if not job_id or not candidate_id:
        return jsonify({ "error": "jobId and candidateId are required." }), 400

    db = load_db()
    job = next((j for j in db.get("jobs", []) if j.get("id") == job_id), None)
    profile = next((p for p in db.get("profiles", []) if p.get("userId") == candidate_id), None)

    if not job or not profile:
        return jsonify({ "error": "Job or Profile not found." }), 404

    # Default fallback content
    default_prep = {
        "questions": [
            f"Could you tell us about your experience building projects requiring {', '.join(job.get('requirements', [])[:3]) or 'web interfaces'}?",
            "Walk us through a challenging engineering problem you solved in your past role.",
            "How do you approach team collaboration and code reviews?"
        ],
        "tips": [
            "Highlight your concrete contributions to web core metrics and layout performance.",
            "Review the core technical constraints in the job requirement list."
        ]
    }

    if not ai_client:
        return jsonify({ **default_prep, "note": "AI Interview generator is running in fallback mode." })

    try:
        prompt = f"""Formulate personalized interview preparation questions and tactical interviewing tips for a candidate applying for:
JOB TITLE: {job.get('title')}
JOB REQUIREMENTS: {", ".join(job.get('requirements', []))}

CANDIDATE PROFILE:
Title: {profile.get('title', '')}
Skills: {", ".join(profile.get('skills', []))}
Experience: {profile.get('experience', '')}

Generate 3 challenging technical interview questions and 2 tactical preparation tips customized specifically to their resume profile."""

        response = ai_client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=InterviewPrepResult,
            )
        )
        if response and response.text:
            parsed = json.loads(response.text.strip())
            return jsonify(parsed)
    except Exception as e:
        print(f"Gemini Interview Prep Error: {e}")

    return jsonify(default_prep)

# AI Job Generation Assistant
@app.route("/api/ai/generate-job", methods=["POST"])
def generate_job_description():
    data = request.json or {}
    title = data.get("title")
    requirements = data.get("requirements") or ""
    location = data.get("location") or "Remote"
    company_id = data.get("companyId")

    if not title:
        return jsonify({ "error": "Job title is required." }), 400

    db = load_db()
    companies = db.get("companies", [])
    company = next((c for c in companies if c.get("id") == company_id), None)
    company_info = f"{company['name']} - {company['description']}" if company else "A leading innovative industry employer"

    default_desc = f"""We are looking for an experienced {title} to join our engineering and product innovation teams. You will work on dynamic features, scale backend APIs, and collaborate closely with cross-functional stakeholders.

Responsibilities include writing clean, testable code, optimizing platform latency, and maintaining state architectures."""

    if not ai_client:
        return jsonify({ "description": default_desc, "note": "Heuristic generator running. Set GEMINI_API_KEY to activate generative descriptions." })

    try:
        prompt = f"""Draft a modern, professional, and detailed Job Description for the following role:
Title: {title}
Company: {company_info}
Location: {location}
Skills/Requirements requested: {requirements}

Include a brief summary of the role, key responsibilities, and expected culture fit. Keep it compact and highly engaging."""

        response = ai_client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )
        if response and response.text:
            return jsonify({ "description": response.text.strip() })
    except Exception as e:
        print(f"Gemini Job Generation Error: {e}")

    return jsonify({ "description": default_desc })

# Serve Built SPA assets in production mode
# Flask serves static files from dist/ folder if in production environment
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_spa(path):
    dist_dir = os.path.join(os.getcwd(), "dist")
    if os.path.exists(dist_dir) and (os.environ.get("NODE_ENV") == "production" or not os.path.exists(os.path.join(os.getcwd(), "src"))):
        # Serve from dist directory
        if path != "" and os.path.exists(os.path.join(dist_dir, path)):
            return send_from_directory(dist_dir, path)
        else:
            return send_from_directory(dist_dir, "index.html")
    else:
        # In development mode, proxying from Vite handles frontend, but we'll show a fallback message here
        return "Backend is running! Please access the application via the dev client running on port 3000."


if __name__ == "__main__":
    # In production/deployment, we bind to port 3000. In local dev, we run backend on port 5000 and proxy from port 3000.
    # We will let env determine the port, defaulting to 3000 if not specified (Vite handles the proxy when we start in dev).
    port = int(os.environ.get("PORT", 3000))
    # We always listen on 0.0.0.0
    app.run(host="0.0.0.0", port=port, debug=(os.environ.get("NODE_ENV") != "production"))
