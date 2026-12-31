import { useState, useEffect } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import KpiCards from "../components/Dashboard/KpiCards";
import DashboardCharts from "../components/Dashboard/DashboardCharts";
import "../components/Dashboard/Dashboard.css";
import {API_BASE} from "../config"

const API_BASE_URL = `${API_BASE}`;

export async function handleExportSnapshot() {
  const root = document.getElementById("dashboard-export-area");
  if (!root) return;

  const sections = Array.from(root.children).filter(
    (el) => el instanceof HTMLElement,
  );

  const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 24;
  const contentWidth = pageWidth - margin * 2;

  let cursorY = margin;

  for (const section of sections) {
    const canvas = await html2canvas(section, {
      scale: 2,
      backgroundColor: "#f8f9fa",
      useCORS: true,
    });

    const imgHeight = (canvas.height * contentWidth) / canvas.width;

    if (cursorY !== margin && cursorY + imgHeight > pageHeight - margin) {
      pdf.addPage();
      cursorY = margin;
    }

    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", margin, cursorY, contentWidth, imgHeight);
    cursorY += imgHeight + 14;
  }

  pdf.save(`dashboard-snapshot-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch(`${API_BASE_URL}/dashboard`, {
          credentials: "include",
        });
        const result = await response.json();
        setData(result);
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return <p className="dashboard-loading">Loading dashboard...</p>;
  }

  if (!data) {
    return <p className="dashboard-loading">Could not load dashboard.</p>;
  }

  return (
    <div className="dashboard-wrapper" id="dashboard-export-area">
      <KpiCards
        contracts={data.contracts}
        licenses={data.licenses}
        renewalAlerts={data.renewalAlerts}
      />

      {(data.charts || data.upcomingRenewals) && (
        <DashboardCharts
          charts={data.charts || {}}
          renewals={data.upcomingRenewals}
        />
      )}
    </div>
  );
}