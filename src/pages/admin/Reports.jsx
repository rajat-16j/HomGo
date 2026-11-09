
import { useCallback, useEffect, useMemo, useState } from "react";
import "./Reports.css";

import {
  FaChartLine,
  FaRupeeSign,
  FaCalendarCheck,
  FaUsers,
  FaDownload,
} from "react-icons/fa";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const PERIOD_OPTIONS = [
  { label: "Last 6 Months", value: "6months" },
  { label: "Last 3 Months", value: "3months" },
  { label: "This Year", value: "thisYear" },
  { label: "Last Year", value: "lastYear" },
];

const TYPE_OPTIONS = [
  { label: "Business Overview", value: "overview" },
  { label: "Revenue Report", value: "revenue" },
  { label: "Booking Report", value: "bookings" },
  { label: "Customer Report", value: "customers" },
];

function getAdminToken() {
  const keys = [
    "homgo_admin_token",
    "adminToken",
    "admin_token",
    "token",
    "accessToken",
    "access_token",
  ];

  for (const key of keys) {
    const value = localStorage.getItem(key);
    if (value) return value;
  }

  for (const key of keys) {
    const value = sessionStorage.getItem(key);
    if (value) return value;
  }

  return "";
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function formatFilenameDate() {
  return new Date().toISOString().slice(0, 10);
}

function Reports() {
  const [period, setPeriod] = useState("6months");
  const [reportType, setReportType] = useState("overview");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error("Admin token not found. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/reports?period=${encodeURIComponent(period)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            (response.status === 401
              ? "Admin authentication failed. Please log in again."
              : `Unable to load reports (${response.status}).`)
        );
      }

      setReport(data);
    } catch (err) {
      setError(err.message || "Unable to load reports.");
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const summary = report?.summary;
  const monthlyData = report?.monthlyData || [];
  const serviceReports = report?.serviceReports || [];

  const maxRevenue = useMemo(
    () => Math.max(1, ...monthlyData.map((item) => Number(item.revenue) || 0)),
    [monthlyData]
  );

  const reportTitle =
    TYPE_OPTIONS.find((option) => option.value === reportType)?.label ||
    "Business Overview";

  function handleDownload() {
    if (!report || !summary) return;

    const rows = [
      ["HomGo Reports"],
      ["Report Type", reportTitle],
      [
        "Report Period",
        PERIOD_OPTIONS.find((option) => option.value === period)?.label || period,
      ],
      ["Generated At", new Date().toLocaleString("en-IN")],
      [],
    ];

    if (reportType === "overview" || reportType === "revenue") {
      rows.push(
        ["Revenue Summary"],
        ["Total Collected (INR)", summary.totalRevenue],
        [],
        ["Monthly Revenue"],
        ["Month", "Revenue (INR)", "Bookings"],
        ...monthlyData.map((item) => [
          item.month,
          item.revenue,
          item.bookings,
        ]),
        []
      );
    }

    if (reportType === "overview" || reportType === "bookings") {
      rows.push(
        ["Booking Summary"],
        ["Total Bookings", summary.totalBookings],
        ["Completed Jobs", summary.completedJobs],
        ["Cancelled Bookings", summary.cancelledBookings],
        ["Completion Rate (%)", summary.completionRate],
        [],
        ["Monthly Booking Performance"],
        ["Month", "Bookings", "Completed", "Cancelled"],
        ...monthlyData.map((item) => [
          item.month,
          item.bookings,
          item.completed,
          item.cancelled,
        ]),
        []
      );
    }

    if (reportType === "overview" || reportType === "customers") {
      rows.push(
        ["Customer Summary"],
        ["New Customers in Period", summary.totalCustomers],
        []
      );
    }

    if (reportType === "overview" || reportType === "revenue") {
      rows.push(
        ["Service Performance"],
        ["Service", "Bookings", "Revenue (INR)"],
        ...serviceReports.map((service) => [
          service.name,
          service.bookings,
          service.revenue,
        ])
      );
    }

    downloadCsv(
      `homgo-${reportType}-${formatFilenameDate()}.csv`,
      rows
    );
  }

  const showRevenue =
    reportType === "overview" || reportType === "revenue";

  const showBookings =
    reportType === "overview" || reportType === "bookings";

  const showCustomers =
    reportType === "overview" || reportType === "customers";

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">HOMGO ADMINISTRATION</span>
          <h1>Reports</h1>
          <p>Track HomGo business performance using your recorded data.</p>
        </div>

        <button
          type="button"
          className="report-download-btn"
          onClick={handleDownload}
          disabled={loading || !report}
        >
          <FaDownload />
          Download Report
        </button>
      </div>

      <div className="reports-filter">
        <div className="reports-filter-field">
          <label htmlFor="report-period">Report Period</label>
          <select
            id="report-period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            {PERIOD_OPTIONS.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="reports-filter-field">
          <label htmlFor="report-type">Report Type</label>
          <select
            id="report-type"
            value={reportType}
            onChange={(event) => setReportType(event.target.value)}
          >
            {TYPE_OPTIONS.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="report-refresh-btn"
          onClick={fetchReport}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="reports-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchReport}>
            Try again
          </button>
        </div>
      )}

      {loading && !report ? (
        <div className="reports-loading">
          <span className="reports-spinner" />
          <p>Generating your reports...</p>
        </div>
      ) : report && summary ? (
        <>
          <div className="reports-data-note">
            Showing live database data for{" "}
            <strong>
              {PERIOD_OPTIONS.find((option) => option.value === period)?.label}
            </strong>
            . {summary.totalRevenue === 0
              ? "No paid payment records were found for this period."
              : "Collected revenue includes records marked Paid."}
          </div>

          <section className="reports-stats">
            {showRevenue && (
              <div className="report-stat-card">
                <div className="report-stat-icon blue">
                  <FaRupeeSign />
                </div>
                <div className="report-stat-content">
                  <span>Total Revenue</span>
                  <h2>{formatCurrency(summary.totalRevenue)}</h2>
                  <small>Paid payment records in this period</small>
                </div>
              </div>
            )}

            {showBookings && (
              <div className="report-stat-card">
                <div className="report-stat-icon green">
                  <FaCalendarCheck />
                </div>
                <div className="report-stat-content">
                  <span>Total Bookings</span>
                  <h2>{summary.totalBookings}</h2>
                  <small>
                    {summary.cancelledBookings} cancelled bookings
                  </small>
                </div>
              </div>
            )}

            {showCustomers && (
              <div className="report-stat-card">
                <div className="report-stat-icon purple">
                  <FaUsers />
                </div>
                <div className="report-stat-content">
                  <span>New Customers</span>
                  <h2>{summary.totalCustomers}</h2>
                  <small>Customer accounts created in this period</small>
                </div>
              </div>
            )}

            {showBookings && (
              <div className="report-stat-card">
                <div className="report-stat-icon orange">
                  <FaChartLine />
                </div>
                <div className="report-stat-content">
                  <span>Completed Jobs</span>
                  <h2>{summary.completedJobs}</h2>
                  <small>
                    {summary.completionRate}% of bookings completed
                  </small>
                </div>
              </div>
            )}
          </section>

          {showRevenue && (
            <section className="report-section">
              <div className="report-section-header">
                <div>
                  <h2>Revenue Overview</h2>
                  <p>Monthly collected revenue and booking performance</p>
                </div>
                <span className="report-section-tag">INR</span>
              </div>

              {monthlyData.length === 0 ? (
                <div className="reports-empty">No monthly data available.</div>
              ) : (
                <div className="revenue-chart">
                  {monthlyData.map((item) => {
                    const value = Number(item.revenue) || 0;
                    const barHeight =
                      value > 0 ? Math.max(8, (value / maxRevenue) * 190) : 3;

                    return (
                      <div className="revenue-column" key={item.month}>
                        <div className="revenue-value">
                          {formatCurrency(value)}
                        </div>
                        <div className="revenue-bar-track">
                          <div
                            className="revenue-bar"
                            style={{ height: `${barHeight}px` }}
                            title={`${item.month}: ${formatCurrency(value)}`}
                          />
                        </div>
                        <span>{item.month.slice(0, 3)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {showBookings && (
            <section className="report-section monthly-report">
              <div className="report-section-header">
                <div>
                  <h2>Monthly Performance</h2>
                  <p>Booking and revenue summary from the database</p>
                </div>
              </div>

              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Bookings</th>
                      <th>Completed</th>
                      <th>Cancelled</th>
                      {showRevenue && <th>Revenue</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyData.map((item) => (
                      <tr key={item.month}>
                        <td>{item.month}</td>
                        <td>{item.bookings}</td>
                        <td className="completed-text">{item.completed}</td>
                        <td className="cancelled-text">{item.cancelled}</td>
                        {showRevenue && (
                          <td className="revenue-text">
                            {formatCurrency(item.revenue)}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {showRevenue && (
            <section className="report-section service-report">
              <div className="report-section-header">
                <div>
                  <h2>Service Performance</h2>
                  <p>Bookings by service and associated paid revenue</p>
                </div>
              </div>

              {serviceReports.length === 0 ? (
                <div className="reports-empty">
                  No service bookings found for this period.
                </div>
              ) : (
                <div className="service-report-list">
                  {serviceReports.map((service) => (
                    <div className="service-report-item" key={service.name}>
                      <div className="service-report-top">
                        <strong>{service.name}</strong>
                        <span>{formatCurrency(service.revenue)}</span>
                      </div>

                      <div className="service-report-progress">
                        <div
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, service.percentage)
                            )}%`,
                          }}
                        />
                      </div>

                      <small>
                        {service.bookings}{" "}
                        {service.bookings === 1 ? "booking" : "bookings"}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <p className="reports-generated-at">
            Report generated{" "}
            {report.generatedAt
              ? new Date(report.generatedAt).toLocaleString("en-IN")
              : "just now"}
          </p>
        </>
      ) : null}
    </div>
  );
}

export default Reports;
