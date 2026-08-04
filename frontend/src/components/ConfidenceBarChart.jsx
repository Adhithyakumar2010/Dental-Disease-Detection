import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

function ConfidenceBarChart({ data = [] }) {
    const labels = data.map((d) => d.disease || "Unknown");
    const scores = data.map((d) => d.avg_confidence || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Data"],
        datasets: [
            {
                label: "Average Confidence (%)",
                data: scores.length > 0 ? scores : [0],
                backgroundColor: "rgba(16, 185, 129, 0.85)",
                borderColor: "#10B981",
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

export default ConfidenceBarChart;
