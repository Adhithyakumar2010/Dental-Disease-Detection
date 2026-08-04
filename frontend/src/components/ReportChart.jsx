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

function ReportChart({ data = [] }) {
    const labels = data.map((d) => d.date || "N/A");
    const counts = data.map((d) => d.count || 0);

    const chartData = {
        labels: labels.length > 0 ? labels : ["No Records"],
        datasets: [
            {
                label: "PDF Reports Generated",
                data: counts.length > 0 ? counts : [0],
                backgroundColor: "rgba(245, 158, 11, 0.85)",
                borderColor: "#F59E0B",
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

export default ReportChart;
