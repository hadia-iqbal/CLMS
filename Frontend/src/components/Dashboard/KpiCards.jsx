function getBalancedColumns(totalCards, maxCols) {
    if (totalCards <= maxCols) return totalCards;
    const rows = Math.ceil(totalCards / maxCols);
    return Math.ceil(totalCards / rows);
  }
  
  const ICONS = {
    contractsTotal: { icon: "bi-files", color: "primary" },
    contractsActive: { icon: "bi-check-circle", color: "success" },
    contractsExpiring: { icon: "bi-hourglass-split", color: "warning" },
    contractsExpired: { icon: "bi-exclamation-octagon", color: "danger" },
    licensesTotal: { icon: "bi-key", color: "primary" },
    licensesActive: { icon: "bi-check-circle", color: "success" },
    licensesExpiring: { icon: "bi-hourglass-split", color: "warning" },
    licensesExpired: { icon: "bi-exclamation-octagon", color: "danger" },
    licensesAllocated: { icon: "bi-diagram-3", color: "info" },
    licensesAvailable: { icon: "bi-battery-half", color: "info" },
    renewalAlerts: { icon: "bi-bell", color: "info" },
  };
  
  function Kpi({ label, value, iconKey }) {
    const { icon, color } = ICONS[iconKey];
    return (
      <div className="kpi-card">
        <div className={`kpi-icon kpi-icon-${color}`}>
          <i className={`bi ${icon}`}></i>
        </div>
        <div>
          <p className="kpi-label">{label}</p>
          <p className="kpi-value">{value}</p>
        </div>
      </div>
    );
  }
  
  export default function KpiCards({ contracts, licenses, renewalAlerts }) {
    const cards = [];
  
    if (contracts) {
      cards.push(
        {
          key: "contractsTotal",
          label: "Total Contracts",
          value: contracts.total,
        },
        {
          key: "contractsActive",
          label: "Active Contracts",
          value: contracts.active,
        },
        {
          key: "contractsExpiring",
          label: "Expiring ≤ 90 Days",
          value: contracts.expiring,
        },
        {
          key: "contractsExpired",
          label: "Expired Contracts",
          value: contracts.expired,
        },
      );
    }
  
    if (licenses) {
      cards.push(
        {
          key: "licensesTotal",
          label: "Total License Products",
          value: licenses.total,
        },
        {
          key: "licensesActive",
          label: "Active Licenses",
          value: licenses.active,
        },
        {
          key: "licensesExpiring",
          label: "Expiring ≤ 90 Days",
          value: licenses.expiring,
        },
        {
          key: "licensesExpired",
          label: "Expired Licenses",
          value: licenses.expired,
        },
        {
          key: "licensesAllocated",
          label: "Total Seats Allocated",
          value: licenses.allocated,
        },
        {
          key: "licensesAvailable",
          label: "Total Seats Available",
          value: licenses.available,
        },
      );
    }
  
    if (typeof renewalAlerts === "number") {
      cards.push({
        key: "renewalAlerts",
        label: "Renewal Alerts",
        value: renewalAlerts,
      });
    }
  
    const columns = getBalancedColumns(cards.length, 5);
  
    return (
      <div
        className="kpi-row"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {cards.map((card) => (
          <Kpi
            key={card.key}
            label={card.label}
            value={card.value}
            iconKey={card.key}
          />
        ))}
      </div>
    );
  }