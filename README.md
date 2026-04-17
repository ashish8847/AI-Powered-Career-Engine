# ◈ AI-Powered Career Engine

> **An intelligent, full-stack career platform powered by LLaMA 3 · RAG · NLP**  
> Built with Flask, Groq API, and Vanilla JavaScript — no subscription, no login required.

![Python](https://img.shields.io/badge/Python-3.8+-blue?style=flat-square&logo=python)
![Flask](https://img.shields.io/badge/Flask-2.3+-black?style=flat-square&logo=flask)
![LLaMA](https://img.shields.io/badge/LLaMA-3.1--8B-orange?style=flat-square)
![Groq](https://img.shields.io/badge/Groq-API-green?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-purple?style=flat-square)

---

## 📌 About

The **AI-Powered Career Engine** is a multi-feature career assistant that helps job seekers at every stage of their job application — from resume analysis to interview preparation. It uses the **Llama 3.1-8B-Instant** model via the **Groq API** for lightning-fast AI responses and is built as a clean, dark-themed single-page web app.

This project was developed as a **Minor Project** for the **Master of Computer Applications (AI & ML)** program at **Chandigarh University** (Jan–May 2026).

---

## ✨ Features

| # | Feature | Description | AI Technique |
|---|---------|-------------|--------------|
| 1 | 📄 **Resume Analyzer** | Score your resume (0–10), get ATS tips, strengths, improvements & keyword matching | Structured JSON Prompting |
| 2 | ✉️ **Cover Letter Generator** | Generate a tailored cover letter matched to any job description | Zero-shot / Few-shot Prompting |
| 3 | 🔍 **Skill Gap Analyzer** | Find missing skills, match %, recommended courses & career roadmap | Semantic Matching + Classification |
| 4 | 🎤 **Interview Prep** | Get 5 role-specific questions with STAR-method answer frameworks | Chain-of-Thought Prompting |
| 5 | ✏️ **AI Resume Rewriter** | Rewrite any resume section with stronger language and ATS optimization | Context Injection (RAG-inspired) |
| 6 | 📊 **Tone & Sentiment Analyzer** | Analyze confidence score, action verb density, readability & tone | NLP / NLU Analysis |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3.8+, Flask 2.3+ |
| **AI Model** | Llama 3.1-8B-Instant via Groq API |
| **PDF Processing** | PyPDF2 |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Fonts** | Google Fonts (Syne, DM Sans) |
| **Config** | python-dotenv |

---

## 📁 Project Structure

```
AI-Powered Career Engine/
├── app.py                  # Flask backend — all routes & AI logic
├── requirements.txt        # Python dependencies
├── .env                    # API key (⚠️ never commit this!)
├── .gitignore
├── README.md
├── templates/
│   └── index.html          # Single-page application
└── static/
    ├── css/
    │   └── style.css       # Dark theme stylesheet
    └── js/
        └── main.js         # Frontend logic
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.8 or higher
- A free Groq API key → [console.groq.com](https://console.groq.com)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/AI-Powered-Career-Engine.git
cd AI-Powered-Career-Engine
```

### 2. Create a Virtual Environment

```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS / Linux
python -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Set Up Your API Key

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
```

> 🔑 **Get a free Groq API key:** Go to [console.groq.com](https://console.groq.com) → Sign up → Create API Key

### 5. Run the Application

```bash
python app.py
```

Open your browser and navigate to → **http://localhost:5000**

---

## 🔌 API Endpoints

| Method | Endpoint | Input | Output |
|--------|----------|-------|--------|
| `POST` | `/analyze` | Resume (PDF/text) + Job Description | JSON — score, strengths, improvements, ATS tips, keywords |
| `POST` | `/cover-letter` | Resume text + Job Description + Tone | Plain text cover letter |
| `POST` | `/skill-gap` | Resume text + Job Description | JSON — matched/missing skills, match %, courses, roadmap |
| `POST` | `/interview-prep` | Resume text + Job Description + Question Type | JSON — 5 questions with STAR frameworks |
| `POST` | `/rewrite` | Resume text + Job Description + Section | Plain text — rewritten section |
| `POST` | `/sentiment` | Resume text | JSON — tone, confidence score, action verb density, readability |

---

## 📦 Dependencies

```
flask>=2.3.0
PyPDF2>=3.0.0
requests>=2.31.0
python-dotenv>=1.0.0
fpdf>=1.7.2
```

Install all at once:
```bash
pip install -r requirements.txt
```

---

## 🖥️ Screenshots

> The app features a dark-themed, tabbed single-page interface with sections for each AI feature.

```
┌─────────────────────────────────────────────────┐
│  ◈ ResumeAI                                     │
│  [Analyzer] [Cover Letter] [Skill Gap] [More..] │
├─────────────────────────────────────────────────┤
│                                                 │
│   AI-Powered                                    │
│   Career Engine                                 │
│   Powered by LLaMA 3 · RAG · NLP               │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 🔒 Privacy & Security

- ✅ **No data is stored** — all processing is stateless and session-based
- ✅ **No user accounts** required
- ✅ **API key** is loaded from `.env` and never exposed to the frontend
- ⚠️ **Never commit your `.env` file** to version control

---

## 🙈 .gitignore

Make sure your `.gitignore` includes:

```gitignore
.env
.venv/
__pycache__/
*.pyc
*.pyo
*.pyd
.DS_Store
*.log
```

---

## 🎓 Academic Context

| Detail | Info |
|--------|------|
| **Degree** | Master of Computer Applications (MCA) |
| **Specialization** | Artificial Intelligence & Machine Learning |
| **University** | Chandigarh University, Mohali, Punjab |
| **Session** | January 2026 – May 2026 |
| **Student** | Ashish Sharma (UID: 25MCI10216) |
| **Guide** | Ms. Harmanjot Kaur (E19510) |

### Syllabus Alignment

| Feature | Course Reference |
|---------|-----------------|
| Resume Analyzer | ML Unit 2 — Evaluation Metrics, F1 Score |
| Cover Letter Generator | GenAI Unit 2 — Zero-shot & Few-shot Prompting |
| Skill Gap Analyzer | ML Unit 2 — Classification, Jaccard Index |
| Interview Prep | GenAI Unit 2 — Chain-of-Thought Prompting |
| AI Section Rewriter | GenAI Unit 3 — RAG (Context Injection) |
| Tone Analyzer | GenAI Unit 1 — NLG/NLU, ML Unit 1 — Classification |

---

## 🚧 Future Scope

- [ ] Multi-language resume support
- [ ] User authentication & resume history
- [ ] Resume Builder with PDF export
- [ ] Real-time job matching via LinkedIn/Indeed API
- [ ] Voice-based interview simulation
- [ ] Chrome extension for one-click job page analysis
- [ ] RAG with vector database for domain-specific advice

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Ashish Sharma**  
MCA — AI & ML | Chandigarh University  
📧 [your-email@example.com]  
🔗 [linkedin.com/in/your-profile]  
🐱 [github.com/your-username]

---

<div align="center">

Made with ❤️ and a lot of prompts

⭐ Star this repo if it helped you!

</div>
