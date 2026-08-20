# ClearVoice 🎙️ — Production-Ready MP4 Background Noise Remover

**ClearVoice** is a modern, high-performance web application designed to automatically extract audio from MP4 video recordings, clean background noise (fan noise, AC hum, electrical hum, traffic, room noise), apply speech enhancement and **-16 LUFS loudness normalization**, and recombine the cleaned audio back with the original video stream (**zero video re-encoding loss**).

---

## 🚀 Key Features

* **Video Stream Copying**: Original video stream is preserved without re-encoding. Recombines cleaned audio using FFmpeg `-c:v copy`, keeping video resolution, bitrate, framerate, and aspect ratio completely untouched.
* **Spectral Noise Reduction Engine**: Powered by stationary noise profiling and spectral gating (`noisereduce` + `scipy` signal processing).
* **3 Processing Modes**:
  * **Light**: Subtle noise removal, preserving 100% natural speech.
  * **Balanced** *(Default)*: Optimal balance between background noise reduction and voice clarity.
  * **Strong**: Aggressive reduction for loud fans, AC hums, and heavy traffic noise.
* **Speech Normalization**: Normalizes final audio to target **-16 LUFS** (EBU R128 standard) with true-peak ceiling (-1.5 dBFS) without amplifying quiet room noise.
* **Real Backend Progress Tracking**: Live job percentage and stage transitions polled asynchronously from backend tasks (Uploading → Extracting → Analyzing → Cleaning → Enhancing → Rebuilding → Complete).
* **Security & Path Traversal Protection**: Random UUID job directories, strict MP4 file validation, sanitized filenames, and argument array execution (`subprocess.run` without `shell=True`).
* **Before / After Comparison**: Allows users to toggle preview between original video and cleaned video before downloading.

---

## 🛠️ Architecture & Tech Stack

```
ClearVoice/
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── main.py           # Application entry & middleware
│   │   ├── config.py         # Pydantic environment configuration
│   │   ├── api/              # RESTful API Endpoints (/health, /upload, /process, /status, /download)
│   │   ├── services/         # Core FFmpeg, Audio, Noise Reduction & Job services
│   │   ├── schemas/          # Pydantic request/response models
│   │   └── utils/            # File security & logging utilities
│   ├── tests/                # Pytest integration tests
│   ├── generate_sample_video.py  # Test video generator script
│   └── requirements.txt
├── frontend/                 # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/       # Header, UploadDropzone, VideoPreview, ProcessingProgress, ResultCard
│   │   ├── hooks/            # useVideoProcessing custom state machine
│   │   └── services/         # Axios API client
│   └── package.json
├── docker-compose.yml        # Docker orchestrator
└── README.md
```

---

## ⚙️ Prerequisites

* **Python**: 3.10+
* **Node.js**: v18+ & npm
* **FFmpeg & FFprobe**: Must be installed on host machine (`ffmpeg -version`)

---

## 💻 Local Development Setup

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment settings
cp .env.example .env

# Run FastAPI backend server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend server will run at: `http://localhost:8000` (Swagger docs at `/docs`).

### 2. Frontend Setup

In a new terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Frontend application will run at: `http://localhost:5173`.

---

## 🐳 Docker Setup

Run the entire application (Backend + Frontend + System FFmpeg) in containers:

```bash
docker compose up --build
```

Access the UI at `http://localhost:5173`.

---

## 🧪 Testing

### Generate Sample Test Video

Synthesize a 5-second test video containing speech tone + artificial brown room noise:

```bash
cd backend
python3 generate_sample_video.py sample_test.mp4
```

### Run Backend Integration Test Suite

```bash
cd backend
PYTHONPATH=. ./venv/bin/pytest tests/test_backend.py
```

---

## 📡 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System health check (FFmpeg & FFprobe status) |
| `POST` | `/api/videos/upload` | Upload & validate MP4 file (`multipart/form-data`) |
| `POST` | `/api/videos/{job_id}/process` | Start background noise reduction job (`mode`: light/balanced/strong) |
| `GET` | `/api/videos/{job_id}/status` | Get job progress & active stage percentage |
| `GET` | `/api/videos/{job_id}/download` | Download final processed `*_cleaned.mp4` |
| `POST` | `/api/videos/{job_id}/cancel` | Cancel processing job and clean intermediate files |
| `GET` | `/api/videos/{job_id}/stream/original` | Stream original MP4 for preview player |
| `GET` | `/api/videos/{job_id}/stream/cleaned` | Stream cleaned MP4 for result player |

---

## 🔒 Security & File Retention

1. **Path Traversal Protection**: Files are assigned unique UUIDs (`uploads/{uuid}/`, `outputs/{uuid}/`).
2. **Safe Subprocess Execution**: Arguments are passed as arrays (`subprocess.run(["ffmpeg", "-i", input])`) to prevent shell injection.
3. **Automatic File Retention**: Periodic background cleanup deletes temporary and output files older than `OUTPUT_RETENTION_HOURS` (default: 2 hours).

---

## 📝 License

MIT License. Built for speech clarity and seamless MP4 audio enhancement.
