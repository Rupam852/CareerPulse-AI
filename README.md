# 🧠 CareerPulse AI — Career Intelligence Platform

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100.0+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.2.0+-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org)

**CareerPulse AI** is an advanced, production-ready **Hybrid AI & Machine Learning Career Intelligence Platform**. It combines **8 Kaggle Datasets (~1.6 Million Training Rows)** with a **5-Tier OpenRouter AI Model Fallback Chain** (`Llama 3.3 70B` ➔ `DeepSeek V3` ➔ `GPT-4o Mini` ➔ `Qwen 2.5 Coder` ➔ `Llama 3.1 8B`) to provide personalized career recommendations, salary estimations, ATS resume evaluations, mock interview answer grading, live GitHub code quality audits, and LinkedIn SEO profile reviews.

---

## 🚀 Key Feature Modules

### 1. 💰 AI Salary Predictor (INR Lakhs & USD)
- **Engine**: Trained Scikit-Learn `RandomForestRegressor` model (`salary_model.joblib`) on 1.6M dataset rows.
- **Output**: Predicts expected annual compensation in both **INR Lakhs/Crores (e.g. ₹38.5 Lakhs / yr)** and **USD ($46,000/yr)** with confidence range intervals and interactive Chart.js bar graphs.

### 2. 🧩 Career Finder ML
- **Engine**: TF-IDF Vectorization & Cosine Similarity Index on candidate education, experience, work style preferences, and skills.
- **Output**: Returns top 3 matching career paths with percentage confidence scores.

### 3. 📉 Skill Gap Analyzer
- **Engine**: Compares user's current technical skills against target industry benchmarks.
- **Output**: Generates **Readiness Score (%)**, estimated months to bridge, missing skill tags, and target certification requirements.

### 4. 🗺️ AI Career Roadmap Generator
- **Engine**: Dataset baseline parameters fused with OpenRouter LLMs.
- **Output**: Generates a 4-Phase step-by-step learning roadmap featuring **Key Skills, Recommended Books & Courses, Portfolio Project Ideas, Target Milestones, and Mentor Advice**.

### 5. 📄 Resume ATS Analyzer & Document Upload
- **Engine**: `pypdf` and `python-docx` text extraction parser + AI ATS Auditor.
- **Output**: Parses text from uploaded **PDF, DOCX, TXT** resume files and computes **ATS Score (0-100)**, keyword match percentage, overall rating, strengths, weaknesses, and improvement suggestions.

### 6. 🎙️ AI Mock Interview Simulator & Answer Evaluator
- **Engine**: 10-Question Bank Generator + OpenRouter Answer Grading Engine.
- **Question Categories**: LeetCode DSA & Algorithm Coding, System Design Architecture, Technical Deep Dives, and Behavioral STAR method scenarios.
- **Output**: Candidate answers are graded out of 10 with performance tier badges, missing technical points, constructive feedback, and ideal model answers.

### 7. 💼 LinkedIn Profile Auditor
- **Engine**: Live OpenGraph Metadata Scraper + AI Profile Auditor.
- **Output**: Fetches candidate public name, avatar photo, headline, and bio snippet, returning an **All-Star Profile Completeness Score (%)**, strengths, and recruiter search optimization tips.

### 8. 🐙 Live GitHub Developer Audit
- **Engine**: Live GitHub REST API (`api.github.com/users/{username}`) + OpenRouter Code Architect.
- **Output**: Displays candidate's real profile photo, public repos, total stars, followers, and top repository to calculate **Developer Score (/100), Code Quality Grade (A+, A, B+)**, and detected technology tags.

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart TD
    User([User / Web Browser]) -->|HTTP / JSON| Frontend[Vercel Frontend - Glassmorphism UI]
    Frontend -->|REST API Calls| Backend[FastAPI Server - Render Cloud]
    
    subgraph Backend Core Architecture
        Backend --> DataLoader[Data Loader Engine - 8 CSV Datasets]
        Backend --> MLEngine[ML Engine - Random Forest & TF-IDF]
        Backend --> Scraper[Live Scrapers - GitHub REST API & OpenGraph HTML]
        Backend --> AIService[OpenRouter 5-Tier AI Model Fallback Chain]
    end

    AIService -->|1. Primary| Model1[meta-llama/llama-3.3-70b-instruct]
    AIService -->|2. Fallback| Model2[deepseek/deepseek-chat]
    AIService -->|3. Fallback| Model3[openai/gpt-4o-mini]
    AIService -->|4. Fallback| Model4[qwen/qwen-2.5-coder-32b-instruct]
    AIService -->|5. Local| LocalML[Scikit-Learn Rule Engine]

    Backend -->|JSON Response| Frontend
```

---

## 🛠️ Tech Stack & Requirements

- **Backend**: Python 3.11+, FastAPI 0.100+, Uvicorn, Pandas, Scikit-Learn, Joblib, BeautifulSoup4, PyPDF, Python-Docx
- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide Icons, Chart.js (`react-chartjs-2`)
- **ML Datasets**: 8 Kaggle Datasets (`backend/Dataset/` folder, ~1.6 Million Rows)
- **AI Models**: OpenRouter API (`llama-3.3-70b`, `deepseek-chat`, `gpt-4o-mini`, `qwen-2.5-coder`)

---

## 💻 Local Setup & Installation

### 1. Prerequisites
Make sure you have **Python 3.11+**, **Node.js 18+**, and **Git** installed on your system.

### 2. Clone Repository
```bash
git clone https://github.com/Rupam852/CareerPulse-AI.git
cd CareerPulse-AI
```

### 3. Backend Setup (`backend/`)
```bash
# Create and activate virtual environment
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux / MacOS: source .venv/bin/activate

cd backend
pip install -r requirements.txt
python train_models.py
```

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```bash
cp .env.example .env
```

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
GITHUB_TOKEN=your_github_token_here          # Optional (raises GitHub API limit to 5000/hr)
FRONTEND_URL=http://127.0.0.1:5173
PYTHON_VERSION=3.11.0
```

> ⚠️ **Note**: Do NOT commit your actual API keys to GitHub! Use `.env` file or cloud environment variables.

Run the FastAPI backend server:
```bash
python run.py
```
Backend API runs at `http://127.0.0.1:8000` (Swagger Docs: `http://127.0.0.1:8000/docs`).

### 4. Frontend Setup (`frontend/`)
Open a new terminal in the `frontend/` directory:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open your browser and navigate to `http://127.0.0.1:5173` (or the Vite URL shown in your terminal).

---

## 📂 Project Directory Structure

```
CareerPulse-AI/
├── backend/
│   ├── app/
│   │   ├── ai_service.py     # OpenRouter 5-Model Fallback Chain
│   │   ├── data_loader.py    # Dataset CSV Ingestion & Memory Management
│   │   ├── main.py           # FastAPI Routes & REST API Endpoints
│   │   ├── ml_engine.py      # Random Forest & TF-IDF Vectorizer Training
│   │   ├── parsers.py        # PDF/DOCX Resume & GitHub API Fetchers
│   │   └── rate_limiter.py   # Sliding-Window Rate Limiter & 1h Abuse Ban
│   ├── .env.example          # Backend Environment Template
│   ├── Dataset/              # 8 Machine Learning Datasets (~1.6M Rows)
│   ├── Procfile              # Process Entrypoint
│   ├── render.yaml           # Render Cloud Blueprint Config
│   ├── requirements.txt      # Python Package Dependencies
│   ├── run.py                # Local Server Runner
│   └── train_models.py       # ML Model Training Script
├── frontend/
│   ├── public/
│   │   ├── favicon.svg       # App Favicon
│   │   └── og-image.jpg      # Social OpenGraph Preview Banner
│   ├── src/
│   │   ├── components/       # Shared UI, SelectBox, ThemeToggle & ServerWakeupDialog
│   │   ├── lib/              # API Client (VITE_BACKEND_URL support)
│   │   ├── pages/            # 9 Career Intelligence Pages
│   │   ├── App.jsx           # Main Layout & Navigation
│   │   ├── index.css         # Tailwind CSS v4 & Eye-Comfort Theme Tokens
│   │   └── main.jsx          # React Entrypoint
│   ├── .env.example          # Frontend Environment Template
│   ├── index.html            # Root HTML Template
│   ├── package.json          # Frontend Dependencies
│   ├── vercel.json           # Vercel SPA Rewrite Rules
│   └── vite.config.js        # Vite + Tailwind Config
└── README.md                 # Documentation
```

---

## 🌐 Production Deployment

### Render (Backend Deployment)
1. Connect your GitHub repository to [Render.com](https://render.com).
2. Create a new **Web Service** using:
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt && python train_models.py`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Add Environment Variable in Render Dashboard:
   - `OPENROUTER_API_KEY` = `sk-or-v1-your_openrouter_api_key_here`

### Vercel (Frontend Deployment)
1. Import repository to [Vercel.com](https://vercel.com).
2. Set **Root Directory** to `frontend` and **Framework Preset** to `Vite`.
3. Add Environment Variable in Vercel Dashboard:
   - `VITE_BACKEND_URL` = `https://your-render-backend-url.onrender.com`
4. Deploy!

---

## 📜 License & Author

Developed with ❤️ by **Rupam Bairagya**.  
Released under the [MIT License](LICENSE).
