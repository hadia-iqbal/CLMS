import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import React, { useState } from "react";
import axios from "axios";
import {
  FaFileContract,
  FaKey,
  FaCalendarAlt,
  FaBuilding,
} from "react-icons/fa";
import { useApp } from "../Context/AppContext";
import {API_BASE} from "../config"
import "./Reports.css";

const REPORT_TYPES = [
  {
    id: "contract",
    name: "Contract Report",
    desc: "Contract terms, owners, vendors, status, and cost.",
    endpoint: `${API_BASE}/reports/contracts`,
    icon: <FaFileContract />,
  },
  {
    id: "license",
    name: "License Report",
    desc: "Entitlements, utilization, costs, and expiry.",
    endpoint: `${API_BASE}/reports/licenses`,
    icon: <FaKey />,
  },
  {
    id: "expiry",
    name: "Expiry Report",
    desc: "Upcoming and overdue records.",
    endpoint: `${API_BASE}/reports/expiry`,
    icon: <FaCalendarAlt />,
  },
  {
    id: "vendor",
    name: "Vendor Report",
    desc: "Supplier concentration and linked records.",
    endpoint: `${API_BASE}/reports/vendors`,
    icon: <FaBuilding />,
  },
];

export default function Reports() {
  const { user } = useApp();

  const [activeReport, setActiveReport] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);

  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : [];

  const canViewReports =
    permissions.includes("reports.view") ||
    user?.role === "Admin";

  const canExportReports =
    permissions.includes("reports.export") ||
    user?.role === "Admin";

  const downloadPDF = () => {
    if (!previewData || previewData.error) {
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(previewData.reportType || "Report", 14, 20);

    doc.setFontSize(10);

    doc.text(
      `Created By: ${previewData.createdBy?.name || "-"}`,
      14,
      30
    );

    doc.text(
      `Created At: ${formatDate(previewData.createdAt)}`,
      14,
      36
    );

    doc.text(
      `Total Records: ${previewData.totalRecords || 0}`,
      14,
      42
    );

    const data = Array.isArray(previewData.data)
      ? previewData.data
      : [];

    if (data.length === 0) {
      doc.text("No records found.", 14, 55);

      doc.save(
        `${(previewData.reportType || "report")
          .replace(/\s+/g, "_")
          .toLowerCase()}.pdf`
      );

      return;
    }

    const columns = Object.keys(data[0]);

    const rows = data.map((record) =>
      columns.map((column) => {
        const value = record[column];

        if (value === null || value === undefined) {
          return "-";
        }

        if (typeof value === "object") {
          return JSON.stringify(value);
        }

        return String(value);
      })
    );

    autoTable(doc, {
      startY: 50,
      head: [columns],
      body: rows,
      styles: {
        fontSize: 8,
      },
      headStyles: {
        fontSize: 8,
      },
    });

    const fileName = `${(previewData.reportType || "report")
      .toLowerCase()
      .replace(/\s+/g, "_")}_${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;

    doc.save(fileName);
  };

  const handleGenerateReport = async (report) => {
    setLoading(true);
    setActiveReport(report.name);
    setPreviewData(null);

    try {
      const response = await axios.get(report.endpoint, {
        withCredentials: true,
      });

      setPreviewData(response.data);
    } catch (error) {
      console.error("Error generating report:", error);

      setPreviewData({
        error: true,
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Could not generate report.",
        statusCode:
          error.response?.status || "Network Error",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString("en-GB");
  };

  const renderCellValue = (value) => {
    if (value === null || value === undefined) {
      return "-";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  };

  if (!canViewReports) {
    return (
      <div className="reports-container">
        <div className="reports-empty-state">
          You do not have permission to view reports.
        </div>
      </div>
    );
  }

  return (
    <div className="reports-container">

      <div className="reports-card-grid">
        {REPORT_TYPES.map((report) => (
          <div
            key={report.id}
            className="report-card"
          >
            <div className="report-icon-box">
              {report.icon}
            </div>

            <h3 className="report-card-title">
              {report.name}
            </h3>

            <p className="report-card-desc">
              {report.desc}
            </p>

            <button
              type="button"
              onClick={() =>
                handleGenerateReport(report)
              }
              className={
                activeReport === report.name
                  ? "report-btn-active"
                  : "report-btn-outline"
              }
              disabled={
                loading &&
                activeReport === report.name
              }
            >
              {loading &&
              activeReport === report.name
                ? "Generating..."
                : "Generate"}
            </button>
          </div>
        ))}
      </div>

      <div className="reports-preview-section">

        <div className="reports-preview-header">
          <h2 className="reports-preview-heading">
            Report Preview
          </h2>
        </div>

        <div className="reports-preview-content">

          {loading && (
            <div className="reports-alert-banner">
              Executing database query for{" "}
              {activeReport}...
            </div>
          )}

          {!loading && previewData?.error && (
            <div className="reports-alert-banner-error">
              <strong>Error:</strong>{" "}
              {previewData.message}
              {" "}
              (Status Code:{" "}
              {previewData.statusCode})
            </div>
          )}

          {!loading &&
            previewData &&
            !previewData.error && (
              <>
                <div className="report-meta">

                  <div className="report-meta-item">
                    <span className="report-meta-label">
                      Report Type
                    </span>

                    <span className="report-meta-value">
                      {previewData.reportType || "-"}
                    </span>
                  </div>

                  <div className="report-meta-item">
                    <span className="report-meta-label">
                      Created By
                    </span>

                    <span className="report-meta-value">
                      {previewData.createdBy?.name || "-"}
                    </span>
                  </div>

                  <div className="report-meta-item">
                    <span className="report-meta-label">
                      Created At
                    </span>

                    <span className="report-meta-value">
                      {formatDate(
                        previewData.createdAt
                      )}
                    </span>
                  </div>

                  <div className="report-meta-item">
                    <span className="report-meta-label">
                      Total Records
                    </span>

                    <span className="report-meta-value">
                      {previewData.totalRecords ?? 0}
                    </span>
                  </div>

                </div>

                {Array.isArray(previewData.data) &&
                previewData.data.length > 0 ? (
                  <div className="reports-table-wrapper">

                    <table className="reports-table">

                      <thead>
                        <tr>
                          {Object.keys(
                            previewData.data[0]
                          ).map((key) => (
                            <th key={key}>
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {previewData.data.map(
                          (record, index) => (
                            <tr
                              key={
                                record.id || index
                              }
                            >
                              {Object.keys(
                                previewData.data[0]
                              ).map((key) => (
                                <td key={key}>
                                  {renderCellValue(
                                    record[key]
                                  )}
                                </td>
                              ))}
                            </tr>
                          )
                        )}
                      </tbody>

                    </table>

                  </div>
                ) : (
                  <div className="reports-empty-state">
                    No records found for this report.
                  </div>
                )}

                {canExportReports && (
                  <div className="report-export-section">
                    <button
                      type="button"
                      className="report-download-btn"
                      onClick={downloadPDF}
                    >
                      Download PDF
                    </button>
                  </div>
                )}
              </>
            )}

          {!loading && !previewData && (
            <div className="reports-empty-state">
              Select a report type above and click
              "Generate" to execute a live query.
            </div>
          )}

        </div>
      </div>

    </div>
  );
}