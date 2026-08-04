import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    Title,
} from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const COLOR_PALETTE = [
    "#2563EB", // Primary Blue
    "#10B981", // Success Green
    "#F59E0B", // Warning Amber
    "#EF4444", // Danger Red
    "#8B5CF6", // Purple
    "#06B6D4", // Cyan
];

function DiseasePieChart({ data = [] }) {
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
            title: { display: true, text: "Disease Distribution (Pie Chart)" },
        },
    };

    return (
        <div style={{ position: "relative", height: "300px", width: "100%" }}>
            <Pie data={chartData} options={options} />
        </div>
    );
}

export default DiseasePieChart;
