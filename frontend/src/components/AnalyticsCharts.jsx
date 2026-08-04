import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from "chart.js";
import { Pie, Line, Bar } from "react-chartjs-2";

// Register Chart.js components including Filler
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const COLOR_PALETTE = [
    "#0D6EFD", // Primary Blue
    "#198754", // Success Green
    "#FFC107", // Warning Yellow
    "#DC3545", // Danger Red
    "#6F42C1", // Purple
    "#0DCAF0", // Info Cyan
];

// 1. Chart 1 – Disease Distribution (Pie Chart)
export function DiseaseDistributionChart({ data = [] }) {
    const labels = data.map((d) => d.disease || "Unknown");
    const counts = data.map((d) => d.count || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Data"],
        datasets: [
            {
                label: "Predictions Count",
                data: counts.length > 0 ? counts : [0],
                backgroundColor: COLOR_PALETTE.slice(0, Math.max(labels.length, 1)),
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "bottom" },
            title: { display: true, text: "Disease Classification Distribution" },
        },
    };

    return (
        <div style={{ position: "relative", height: "300px", width: "100%" }}>
            <Pie data={chartData} options={options} />
        </div>
    );
}

// 2. Chart 2 – Prediction History (Line Chart)
export function PredictionHistoryChart({ data = [] }) {
    const labels = data.map((d) => d.date || "N/A");
    const counts = data.map((d) => d.count || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Records"],
        datasets: [
            {
                label: "AI Predictions",
                data: counts.length > 0 ? counts : [0],
                borderColor: "#0D6EFD",
                backgroundColor: "rgba(13, 110, 253, 0.15)",
                fill: true,
                tension: 0.3,
                pointRadius: 4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "top" },
            title: { display: true, text: "AI Prediction Frequency Over Time" },
        },
        scales: {
            y: { beginAtZero: true, ticks: { precision: 0 } },
        },
    };

    return (
        <div style={{ position: "relative", height: "300px", width: "100%" }}>
            <Line data={chartData} options={options} />
        </div>
    );
}

// 3. Chart 3 – Confidence Distribution (Bar Chart)
export function ConfidenceDistributionChart({ data = [] }) {
    const labels = data.map((d) => d.disease || "Unknown");
    const scores = data.map((d) => d.avg_confidence || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Data"],
        datasets: [
            {
                label: "Average Confidence (%)",
                data: scores.length > 0 ? scores : [0],
                backgroundColor: "rgba(25, 135, 84, 0.85)",
                borderColor: "#198754",
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "top" },
            title: { display: true, text: "Average AI Confidence per Disease Class" },
        },
        scales: {
            y: { beginAtZero: true, max: 100 },
        },
    };

    return (
        <div style={{ position: "relative", height: "300px", width: "100%" }}>
            <Bar data={chartData} options={options} />
        </div>
    );
}

// 4. Chart 4 – Reports Generated (Bar Chart)
export function ReportHistoryChart({ data = [] }) {
    const labels = data.map((d) => d.date || "N/A");
    const counts = data.map((d) => d.count || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Records"],
        datasets: [
            {
                label: "PDF Reports Generated",
                data: counts.length > 0 ? counts : [0],
                backgroundColor: "rgba(13, 202, 240, 0.85)",
                borderColor: "#0DCAF0",
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "top" },
            title: { display: true, text: "Diagnostic PDF Report Generation Trends" },
        },
        scales: {
            y: { beginAtZero: true, ticks: { precision: 0 } },
        },
    };

    return (
        <div style={{ position: "relative", height: "300px", width: "100%" }}>
            <Bar data={chartData} options={options} />
        </div>
    );
}
