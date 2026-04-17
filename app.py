from flask import Flask, render_template, request, jsonify
import PyPDF2
import requests
import os
import json
from dotenv import load_dotenv
import io

load_dotenv()

app = Flask(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.1-8b-instant"

def call_groq(system_prompt, user_message, json_mode=False):
    if not GROQ_API_KEY:
        return None, "Missing GROQ_API_KEY in .env file."
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message}
        ],
        "max_tokens": 2048,
        "temperature": 0.7
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}
    try:
        resp = requests.post(GROQ_URL, headers=headers, json=payload, timeout=30)
        if resp.status_code == 200:
            return resp.json()["choices"][0]["message"]["content"], None
        else:
            return None, f"API error {resp.status_code}"
    except Exception as e:
        return None, str(e)

def extract_text_from_pdf(file_bytes):
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted
    return text.strip()

# Routes

@app.route("/")
def index():
    return render_template("index.html")

# 1. Resume Analyzer
@app.route("/analyze", methods=["POST"])
def analyze():
    resume_text = ""
    if "resume" in request.files and request.files["resume"].filename:
        file_bytes = request.files["resume"].read()
        resume_text = extract_text_from_pdf(file_bytes)
    elif request.form.get("resume_text"):
        resume_text = request.form.get("resume_text")

    if not resume_text:
        return jsonify({"error": "No resume provided."}), 400

    job_desc = request.form.get("job_description", "")
    tone = request.form.get("tone", "Friendly Mentor")

    user_msg = f"Resume:\n{resume_text}\n"
    if job_desc.strip():
        user_msg += f"\nJob Description:\n{job_desc}\n"
    user_msg += f"""
Provide structured feedback as JSON with keys:
- score (number out of 10)
- strengths (list of strings)
- improvements (list of strings)
- keywords_matched (list, only if job desc provided)
- keywords_missing (list, only if job desc provided)
- ats_tips (list of ATS optimization tips)
- final_recommendation (string)
Tone: {tone}. Return ONLY valid JSON.
"""
    sys_prompt = f"You are an expert resume reviewer. Give {tone.lower()} feedback. Always return valid JSON only."
    result, err = call_groq(sys_prompt, user_msg, json_mode=True)
    if err:
        return jsonify({"error": err}), 500
    try:
        data = json.loads(result)
        return jsonify(data)
    except:
        return jsonify({"raw": result})

# 2. AI Cover Letter Generator
@app.route("/cover-letter", methods=["POST"])
def cover_letter():
    data = request.get_json()
    resume_text = data.get("resume_text", "")
    job_desc = data.get("job_description", "")
    tone = data.get("tone", "professional")

    sys_prompt = "You are an expert career coach and professional writer."
    user_msg = f"""
Using the resume and job description below, write a compelling, tailored cover letter.
Tone: {tone}
Resume: {resume_text}
Job Description: {job_desc}
Write only the cover letter text, no extra commentary.
"""
    result, err = call_groq(sys_prompt, user_msg)
    if err:
        return jsonify({"error": err}), 500
    return jsonify({"cover_letter": result})

# 3. Skill Gap Analyzer
@app.route("/skill-gap", methods=["POST"])
def skill_gap():
    data = request.get_json()
    resume_text = data.get("resume_text", "")
    job_desc = data.get("job_description", "")

    sys_prompt = "You are a technical career advisor and skills analyst. Return valid JSON only."
    user_msg = f"""
Analyze the resume and job description. Return JSON with:
- matched_skills: list of skills in both
- missing_skills: list of skills required but not in resume
- recommended_courses: list of short course suggestions for missing skills
- match_percentage: integer 0-100
- career_roadmap: list of 3-5 action steps to close the skill gap

Resume: {resume_text}
Job Description: {job_desc}
Return ONLY valid JSON.
"""
    result, err = call_groq(sys_prompt, user_msg, json_mode=True)
    if err:
        return jsonify({"error": err}), 500
    try:
        return jsonify(json.loads(result))
    except:
        return jsonify({"raw": result})

# 4. AI Interview Prep
@app.route("/interview-prep", methods=["POST"])
def interview_prep():
    data = request.get_json()
    resume_text = data.get("resume_text", "")
    job_desc = data.get("job_description", "")
    question_type = data.get("question_type", "behavioral")

    sys_prompt = "You are an expert interview coach. Return valid JSON only."
    user_msg = f"""
Based on this resume and job description, generate 5 {question_type} interview questions with ideal answer frameworks using STAR method.
Return JSON with key: questions (list of objects with 'question' and 'answer_framework' fields).
Resume: {resume_text}
Job Description: {job_desc}
Return ONLY valid JSON.
"""
    result, err = call_groq(sys_prompt, user_msg, json_mode=True)
    if err:
        return jsonify({"error": err}), 500
    try:
        return jsonify(json.loads(result))
    except:
        return jsonify({"raw": result})

# 5. Resume Rewriter
@app.route("/rewrite", methods=["POST"])
def rewrite():
    data = request.get_json()
    resume_text = data.get("resume_text", "")
    job_desc = data.get("job_description", "")
    section = data.get("section", "summary")

    sys_prompt = "You are a professional resume writer specializing in ATS optimization."
    user_msg = f"""
Rewrite the '{section}' section of this resume to better match the job description.
Use strong action verbs, quantify achievements where possible, and optimize for ATS.
Resume: {resume_text}
Job Description: {job_desc}
Return only the rewritten section text, no commentary.
"""
    result, err = call_groq(sys_prompt, user_msg)
    if err:
        return jsonify({"error": err}), 500
    return jsonify({"rewritten": result})

# 6. Resume Sentiment & Tone Analyzer
@app.route("/sentiment", methods=["POST"])
def sentiment():
    data = request.get_json()
    resume_text = data.get("resume_text", "")

    sys_prompt = "You are an NLP specialist. Return valid JSON only."
    user_msg = f"""
Analyze the tone and language of this resume. Return JSON with:
- overall_tone: string (e.g., confident, passive, aggressive, professional)
- confidence_score: integer 0-100
- action_verb_density: string (low/medium/high)
- readability_level: string
- tone_suggestions: list of improvement tips
Resume: {resume_text}
Return ONLY valid JSON.
"""
    result, err = call_groq(sys_prompt, user_msg, json_mode=True)
    if err:
        return jsonify({"error": err}), 500
    try:
        return jsonify(json.loads(result))
    except:
        return jsonify({"raw": result})

if __name__ == "__main__":
    app.run(debug=True, port=5000, use_reloader=False)