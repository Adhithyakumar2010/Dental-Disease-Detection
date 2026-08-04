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
    const labels = data.map((d) => d.date || "N/A");
    const counts = data.map((d) => d.count || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Records"],
        datasets: [
            {
                label: "AI Predictions",
                data: counts.length > 0 ? counts : [0],
                borderColor: "#2563EB",
                backgroundColor: "rgba(37, 99, 235, 0.15)",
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

export default PredictionLineChart;
