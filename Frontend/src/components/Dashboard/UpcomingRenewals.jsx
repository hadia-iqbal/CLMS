export default function UpcomingRenewals({ renewals }) {
    return (
      <div className="chart-card">
        <div className="chart-card-header">Upcoming Renewals</div>
        <div className="chart-card-body">
          {renewals.length === 0 && (
            <p className="renewals-empty">No upcoming renewals.</p>
          )}
          {renewals.map((item) => (
            <div className="renewal-row" key={item.title}>
              <div className="date-box">
                <small>
                  {new Date(item.date).toLocaleDateString("en-US", {
                    month: "short",
                  })}
                </small>
                <strong>{new Date(item.date).getDate()}</strong>
              </div>
              <div>
                <p className="renewal-title">{item.title}</p>
                <p className="renewal-vendor">
                  {item.vendor} · {new Date(item.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }