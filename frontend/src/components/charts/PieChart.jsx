import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

function DiseasePieChart({ data = [] }) {
    const labels = data.length > 0 ? data.map((d) => d.disease) : ["Caries", "Gingivitis", "Periodontitis", "Healthy", "Impacted"];
    const counts = data.length > 0 ? data.map((d) => d.count) : [42, 28, 19, 35, 12];

    const chartData = {
        labels,
        datasets: [
            {
                data: counts,
                backgroundColor: [
                    "#2563eb",
                    "#0ea5e9",
                    "#10b981",
                    "#f59e0b",
                    "#ef4444",
                ],
                borderWidth: 2,
                borderColor: "#ffffff",
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    font: { family: "Inter", size: 12 },
                    usePointStyle: true,
                    padding: 16,
                },
            },
            tooltip: {
                backgroundColor: "#0f172a",
                padding: 12,
                cornerRadius: 8,
            },
        },
        cutout: "68%",
    };

    return (
        <div className="chart-container">
            <Doughnut data={chartData} options={options} />
        </div>
    );
}

export default DiseasePieChart;
