import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AuditLogs.css";
import {API_BASE} from "../../config"

const AuditLog = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE_URL = `${API_BASE}`;

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_BASE_URL}/audit-logs`, {
        withCredentials: true,
      });

      setAuditLogs(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch audit logs:", err);
      setError(
        err.response?.data?.error?.message || "Failed to load audit logs"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatAction = (action) => {
    if (!action) return "—";
    return action.replaceAll("_", " ").toUpperCase();
  };

  return (
    <div className="audit-logs-page">
      <div className="audit-logs-card">
        {loading && (
          <div className="audit-state">
            Loading audit logs...
          </div>
        )}

        {!loading && error && (
          <div className="audit-state audit-error">
            {error}
          </div>
        )}

        {!loading && !error && auditLogs.length === 0 && (
          <div className="audit-state">
            No audit logs found.
          </div>
        )}

        {!loading && !error && auditLogs.length > 0 && (
          <div className="audit-table-wrapper">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>TIME</th>
                  <th>USER</th>
                  <th>ACTION</th>
                  <th>ENTITY</th>
                  <th>ENTITY ID</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="audit-user-name">
                      {log.user?.name || "Unknown User"}
                    </td>
                    <td>
                      <span
                        className={`audit-action audit-action-${log.action
                          ?.toLowerCase()
                          .replaceAll("_", "-")}`}
                      >
                        {formatAction(log.action)}
                      </span>
                    </td>
                    <td>
                      {log.entityType || "—"}
                    </td>
                    <td>
                      {log.entityId ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLog;