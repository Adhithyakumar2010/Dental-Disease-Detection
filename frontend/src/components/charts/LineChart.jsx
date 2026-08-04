import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

function PredictionLineChart({ data = [] }) {
    const labels = data.length > 0 ? data.map((d) => d.date) : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const values = data.length > 0 ? data.map((d) => d.count) : [14, 22, 19, 31, 28, 45];

    const chartData = {
        labels,
        datasets: [
            {
                label: "AI Predictions",
                data: values,
                borderColor: "#2563eb",
                backgroundColor: "rgba(37, 99, 235, 0.08)",
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: "#2563eb",
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: "#0f172a",
                padding: 12,
                cornerRadius: 8,
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { family: "Inter", size: 12 }, color: "#64748b" },
            },
            y: {
                grid: { color: "#f1f5f9" },
                ticks: { font: { family: "Inter", size: 12 }, color: "#64748b" },
            },
        },
    };

    return (
        <div className="chart-container">
            <Line data={chartData} options={options} />
        </div>
    );
}

export default PredictionLineChart;
