# Dental Disease Detection AI Platform 🦷⚡

A clinical-grade Dental Disease Detection web application powered by Deep Learning (**Hybrid ResNet18 + CBAM**), Explainable AI (**Grad-CAM**), **Django REST Framework**, and **React.js**.

---

## 🌟 Project Overview

The **Dental Disease Detection AI** platform assists dental clinicians and radiologists by performing automated diagnostic inference on Dental Panoramic (OPG) X-rays. It classifies images into 6 disease categories, calculates precision confidence scores, generates visual Grad-CAM attention heatmaps, compiles PDF diagnostic reports, and displays real-time analytics.

---

## ✨ Features

- 🏥 **Patient Management**: Complete CRUD records with search, sorting, and pagination.
- ⚡ **AI Diagnostic Inference**: Automated PyTorch inference powered by a pre-trained **Hybrid ResNet18 + CBAM** model.
- 🔍 **Grad-CAM Explainability (XAI)**: Generates localized attention heatmaps highlighting region-of-interest diagnostic evidence on dental X-rays.
- 📄 **PDF Report Generation**: Automatic generation of A4 PDF reports summarizing patient details, predictions, disease probability distributions, and heatmaps via **ReportLab**.
- 📊 **Analytics Dashboard**: Interactive Chart.js visualizations (Pie, Line, and Bar charts) tracking disease distribution, prediction frequency trends, average model confidence, and report generation statistics.
- 🐳 **Production Deployment**: Containerized with Docker Compose using **Gunicorn** and **Nginx**.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, Bootstrap 5, React Router, Chart.js |
| **Backend** | Django, Django REST Framework |
| **Database** | PostgreSQL (SQLite local fallback) |
| **AI / ML** | PyTorch, Hybrid ResNet18, CBAM, OpenCV, NumPy |
| **PDF Engine** | ReportLab |
| **Deployment** | Docker, Docker Compose, Gunicorn, Nginx |

---

## 📁 Folder Structure

```
Dental-Disease-Detection/
├── backend/
│   ├── ai/
│   │   ├── models/
│   │   │   └── resnet_cbam.py
│   │   ├── inference/
│   │   │   ├── predict.py
│   │   │   ├── preprocessing.py
│   │   │   └── labels.py
│   │   ├── explainability/
│   │   │   ├── gradcam.py
│   │   │   └── heatmap.py
│   │   ├── weights/
│   │   │   └── hybrid_resnet_cbam.pth
│   │   └── utils.py
│   ├── patients/
│   ├── predictions/
│   ├── reports/
│   ├── dashboard/
│   ├── media/
│   │   ├── uploads/
│   │   ├── heatmaps/
│   │   └── reports/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── Navbar.jsx
│   │   │   ├── cards/
│   │   │   │   ├── PatientCard.jsx
│   │   │   │   ├── PredictionCard.jsx
│   │   │   │   └── ReportCard.jsx
│   │   │   ├── charts/
│   │   │   │   ├── PieChart.jsx
│   │   │   │   ├── LineChart.jsx
│   │   │   │   └── BarChart.jsx
│   │   │   └── tables/
│   │   │       ├── PatientTable.jsx
│   │   │       ├── PredictionTable.jsx
│   │   │       └── ReportTable.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Patients.jsx
│   │   │   ├── Prediction.jsx
│   │   │   ├── PredictionHistory.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Analytics.jsx
│   │   └── services/
│   └── package.json
├── data/
│   ├── train/
│   ├── val/
│   └── test/
├── docker-compose.yml
├── Dockerfile
├── nginx.conf
└── README.md
```

---

## ⚡ AI Workflow Pipeline

1. **Input**: Dental OPG X-ray uploaded via React interface.
2. **Preprocessing**: OpenCV resizes image to `224x224`, normalizes pixel tensors via ImageNet mean/std.
3. **Inference**: Loaded PyTorch `ResNet18_CBAM` model computes raw logit tensor.
4. **Softmax**: Converts logits into 6-class probability distribution.
5. **Grad-CAM**: Computes backpropagated feature map gradients at layer `cbam4` to extract heatmaps.
6. **Overlay**: OpenCV overlays colored JET colormap heatmap onto original image.
7. **ReportLab**: PDF report compiled dynamically and stored under `media/reports/`.

---

## 🔌 REST API Endpoints

- `GET /api/patients/` - List patients
- `POST /api/patients/` - Register new patient
- `POST /api/predictions/predict/` - Execute AI inference & Grad-CAM heatmap
- `GET /api/predictions/` - List prediction history
- `GET /api/reports/` - List reports
- `GET /api/reports/{id}/download/` - Download PDF report
- `GET /api/dashboard/analytics/` - Retrieve analytical metrics

---

## 🐳 Docker Deployment Guide

To run the complete production environment using Docker Compose:

```bash
docker-compose up --build
```

Access services:
- **Frontend SPA**: `http://localhost:80`
- **Django REST API**: `http://localhost:8000/api/`

---

## 📄 License

This project is open-source under the MIT License.
