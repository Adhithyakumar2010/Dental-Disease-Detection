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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function ConfidenceBarChart({ data = [] }) {
    const labels = data.length > 0 ? data.map((d) => d.disease) : ["Caries", "Gingivitis", "Periodontitis", "Healthy", "Impacted"];
    const values = data.length > 0 ? data.map((d) => d.avg_confidence) : [94.2, 91.8, 89.5, 98.4, 95.1];

    const chartData = {
        labels,
        datasets: [
            {
                label: "Avg Confidence (%)",
                data: values,
                backgroundColor: "#10b981",
                borderRadius: 8,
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
                min: 0,
                max: 100,
                grid: { color: "#f1f5f9" },
                ticks: { font: { family: "Inter", size: 12 }, color: "#64748b" },
            },
        },
    };

    return (
        <div className="chart-container">
            <Bar data={chartData} options={options} />
        </div>
    );
}

export default ConfidenceBarChart;
