function SummaryCard({ title, value, icon, variant = "primary" }) {
    const getVariantClass = () => {
        switch (variant) {
            case "success":
                return "stat-icon-success";
            case "warning":
                return "stat-icon-warning";
            case "danger":
                return "stat-icon-danger";
            default:
                return "stat-icon-primary";
        }
    };

    return (
        <div className="stat-card-widget">
            <div>
                <p className="stat-label-text">{title}</p>
                <h3 className="stat-val-number">{value}</h3>
            </div>
            {icon && (
                <div className={`stat-icon-wrapper ${getVariantClass()}`}>
                    {icon}
                </div>
            )}
        </div>
    );
}

export default SummaryCard;
