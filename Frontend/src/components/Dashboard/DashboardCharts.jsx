import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
    BarChart,
    Bar,
  } from "recharts";
  import UpcomingRenewals from "./UpcomingRenewals";
  
  const PIE_COLORS = ["#0d6efd", "#dc3545", "#fd7e14", "#ffc107", "#20c997"];
  
  function TrendCard({ title, data }) {
    const gradientId = `fill-${title.replace(/\s+/g, "-")}`;
  
    return (
      <div className="chart-card">
        <div className="chart-card-header">{title}</div>
        <div className="chart-card-body">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d6efd" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#0d6efd" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#0d6efd"
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={{ r: 4, fill: "#0d6efd" }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }
  
  function TypesPieCard({ title, data }) {
    return (
      <div className="chart-card">
        <div className="chart-card-header">{title}</div>
        <div className="chart-card-body">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <Pie
                data={data}
                dataKey="value"
                nameKey="type"
                innerRadius={45}
                outerRadius={68}
                paddingAngle={2}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.type}
                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Legend
                verticalAlign="bottom"
                height={56}
                wrapperStyle={{ fontSize: 12, lineHeight: "18px", paddingTop: 6 }}
              />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }
  export default function DashboardCharts({ charts, renewals }) {
    const vendorData = charts.vendorDistribution || [];
    const vendorHasContracts =
      vendorData.length > 0 && "contracts" in vendorData[0];
    const vendorHasLicenses =
      vendorData.length > 0 && "licenses" in vendorData[0];
  
    return (
      <>
        {(charts.contractExpiryTrend || charts.contractTypes) && (
          <div className="chart-row">
            {charts.contractExpiryTrend && (
              <TrendCard
                title="Contract Expiry Trend"
                data={charts.contractExpiryTrend}
              />
            )}
            {charts.contractTypes && (
              <TypesPieCard title="Contract Types" data={charts.contractTypes} />
            )}
          </div>
        )}
  
        {(charts.licenseExpiryTrend || charts.licenseTypes) && (
          <div className="chart-row">
            {charts.licenseExpiryTrend && (
              <TrendCard
                title="License Expiry Trend"
                data={charts.licenseExpiryTrend}
              />
            )}
            {charts.licenseTypes && (
              <TypesPieCard title="License Types" data={charts.licenseTypes} />
            )}
          </div>
        )}
  
        {(vendorData.length > 0 || renewals) && (
          <div className="chart-row">
            {vendorData.length > 0 && (
              <div className="chart-card">
                <div className="chart-card-header">Vendor Distribution</div>
                <div className="chart-card-body">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={vendorData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" />
                      <XAxis dataKey="vendor" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      {vendorHasContracts && (
                        <Bar
                          dataKey="contracts"
                          fill="#0d6efd"
                          radius={[4, 4, 0, 0]}
                          barSize={28}
                        />
                      )}
                      {vendorHasLicenses && (
                        <Bar
                          dataKey="licenses"
                          fill="#93c5fd"
                          radius={[4, 4, 0, 0]}
                          barSize={28}
                        />
                      )}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
  
            {renewals && <UpcomingRenewals renewals={renewals} />}
          </div>
        )}
      </>
    );
  }