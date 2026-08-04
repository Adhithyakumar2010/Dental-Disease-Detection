# 🦷 Dental Disease Detection System

An end-to-end, production-ready AI clinical platform for automated **Dental OPG X-Ray Disease Classification**, **Grad-CAM Explainable AI (XAI) Heatmap Visualization**, and **Professional PDF Diagnostic Report Generation**.

---

## 🚀 Key Features

- 🏥 **Patient Management System**: Complete CRUD interface for registering and managing patient records.
- 🔬 **Hybrid ResNet18 + CBAM AI Inference**: Deep learning classification model incorporating Convolutional Block Attention Modules (CBAM) for enhanced feature attention.
- 🎨 **Grad-CAM Explainable AI (XAI)**: Generates visual heatmaps highlighting exact anatomical regions contributing to disease predictions.
- 📄 **Professional PDF Reports**: Automated clinical report generation using ReportLab, containing patient info, diagnostic findings, confidence scores, probability distributions, original X-rays, and Grad-CAM heatmaps.
- 📊 **Analytics Dashboard**: Interactive Chart.js data visualizations (Pie, Line, and Bar charts) summarizing disease frequency, prediction trends, and report generation statistics.
- 🐳 **Production-Ready Docker Infrastructure**: Multi-container containerization powered by Nginx, Gunicorn, Django REST Framework, React, and PostgreSQL.

---

## 🛠️ Technology Stack

| Component | Approved Technologies |
|---|---|
| **Frontend** | React.js, Bootstrap 5, React Router, Chart.js |
| **Backend** | Django, Django REST Framework, Gunicorn |
| **Database** | PostgreSQL |
| **AI / Machine Learning** | PyTorch, Hybrid ResNet18, CBAM, OpenCV, NumPy |
| **Reporting** | ReportLab |
| **Deployment** | Docker, Docker Compose, Nginx |

---

## 📁 Folder Structure

```
Dental-Disease-Detection/
├── backend/
│   ├── ai/
│   │   ├── models/resnet_cbam.py
│   │   ├── weights/hybrid_resnet_cbam.pth
│   │   ├── gradcam.py
│   │   ├── heatmap.py
│   │   ├── labels.py
│   │   ├── predict.py
│   │   ├── preprocessing.py
│   │   └── utils.py
│   ├── config/ (Django settings, urls, wsgi)
│   ├── dashboard/ (Analytics services & endpoints)
│   ├── patients/ (Patient models & ViewSets)
│   ├── predictions/ (Prediction inference API)
│   ├── reports/ (ReportLab PDF generator & ViewSets)
│   ├── Dockerfile
│   ├── gunicorn.conf.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/ (Navbar, Sidebar, Layout, AnalyticsCharts)
│   │   ├── pages/ (Dashboard, Patients, Prediction, Reports, Analytics)
│   │   ├── services/ (API service clients)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   └── package.json
├── training/
│   ├── checkpoints/ (hybrid_resnet_cbam.pth)
│   ├── logs/ (training & evaluation JSON logs)
│   ├── train.py
│   └── evaluate.py
├── data/
│   ├── train/ (BDC-BDR, Caries, Fractured Teeth, Healthy Teeth, Impacted teeth, Infection)
│   ├── val/
│   └── test/
├── docker-compose.yml
├── nginx.conf
├── .env.example
└── README.md
```

---

## ⚡ Quick Start & Development Setup

### 1. Environment Configuration
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

### 2. Local Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # On Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

### 3. Local Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Visit the application locally at **`http://127.0.0.1:5173/`**.

---

## 🐳 Production Deployment (Docker Compose)

To launch the complete containerized application stack (Nginx + React + Gunicorn + Django + PostgreSQL):

```bash
docker compose up --build -d
```

### Production Services

- **Web Application**: `http://localhost/`
- **Django REST API**: `http://localhost/api/`
- **Django Admin Panel**: `http://localhost/admin/`

To stop the services:
```bash
docker compose down
```

---

## 📡 REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/patients/` | List all patients |
| `POST` | `/api/patients/` | Create a new patient record |
| `POST` | `/api/predict/` | Upload X-ray, perform AI inference & Grad-CAM |
| `GET` | `/api/predictions/` | List prediction history |
| `GET` | `/api/reports/` | List clinical PDF reports |
| `GET` | `/api/reports/{id}/download/` | Download diagnostic PDF report |
| `GET` | `/api/dashboard/analytics/` | Retrieve Chart.js analytics statistics |

---

## 🧬 AI Model & Explainability Pipeline

1. **Preprocessing**: Input Dental OPG X-ray images are loaded, converted to RGB, resized to `(224, 224)`, and normalized using ImageNet statistics.
2. **Inference**: High-level features pass through `ResNet18_CBAM` with Spatial and Channel Attention modules.
3. **Grad-CAM**: Backpropagates class activations to extract feature maps from `layer4`/`cbam4`, applying OpenCV `JET` colormap to generate an overlay heatmap.
4. **Report & Archive**: Results, confidence percentages, probability distributions, heatmaps, and downloadable PDFs are saved to PostgreSQL.

---

## 📄 License & Contributors

This project is licensed under the MIT License. Developed for clinical dental diagnostic support.
