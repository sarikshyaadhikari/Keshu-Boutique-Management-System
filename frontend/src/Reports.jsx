
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "./Reports.css";

const salesData = [
  { name: "Saree", value: 1700 },
  { name: "Kurti", value: 1050 },
  { name: "Lehenga", value: 750 },
  { name: "Tops", value: 350 },
  { name: "Accessories", value: 156 },
];

const inventoryData = [
  { name: "Saree", value: 45 },
  { name: "Kurti", value: 32 },
  { name: "Lehenga", value: 18 },
  { name: "Tops", value: 8 },
  { name: "Accessories", value: 25 },
];

const customerData = [
  { name: "New", value: 46 },
  { name: "Returning", value: 120 },
  { name: "Inactive", value: 20 },
];

const reportData = {
  sales: {
    title: "Sales by Category",
    tableTitle: "Product Performance",
    column: "Quantity Sold",
    chart: salesData,
    cards: [
      { label: "Total Sales", value: "$4,006", icon: "$" },
      { label: "Total Orders", value: "45", icon: "▤" },
      { label: "Best-selling Category", value: "Saree", icon: "↗" },
      { label: "Total Customers", value: "186", icon: "♙" },
    ],
    rows: [
      ["Silk Saree", 18],
      ["Cotton Kurti", 14],
      ["Lehenga Set", 10],
      ["Dupatta", 6],
      ["Blouse", 22],
    ],
  },

  inventory: {
    title: "Stock by Category",
    tableTitle: "Inventory Overview",
    column: "Available Stock",
    chart: inventoryData,
    cards: [
      { label: "Total Stock", value: "128", icon: "▤" },
      { label: "Categories", value: "5", icon: "▦" },
      { label: "Low Stock Categories", value: "1", icon: "!" },
      { label: "Out of Stock", value: "0", icon: "○" },
    ],
    rows: inventoryData.map(item => [
      item.name,
      item.value,
    ]),
  },

  customers: {
    title: "Customer Distribution",
    tableTitle: "Customer Overview",
    column: "Customers",
    chart: customerData,
    cards: [
      { label: "Total Customers", value: "186", icon: "♙" },
      { label: "New Customers", value: "46", icon: "+" },
      { label: "Returning Customers", value: "120", icon: "↻" },
      { label: "Inactive Customers", value: "20", icon: "○" },
    ],
    rows: customerData.map(item => [
      item.name,
      item.value,
    ]),
  },
};

export default function Reports() {
  const [activeReport, setActiveReport] = useState("sales");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");

  const report = reportData[activeReport];

  function generateReport() {
    if (!startDate || !endDate) {
      setMessage("Please select both start and end dates.");
      return;
    }

    if (startDate > endDate) {
      setMessage("End date must be after the start date.");
      return;
    }

    setMessage(
      `Preview for ${startDate} to ${endDate}. ` +
      "Sample data shown until the backend is connected."
    );
  }

  function downloadReport() {
    const csv = [
      ["Category / Product", report.column],
      ...report.rows,
    ]
      .map(row => row.join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `keshu-${activeReport}-sample-report.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="reports-page">

      <p className="reports-description">
        Monitor sales, inventory and customer performance.
      </p>

      <div className="report-tabs">
        {[
          ["sales", "Sales Report"],
          ["inventory", "Inventory Report"],
          ["customers", "Customer Report"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={`report-tab ${
              activeReport === key ? "active" : ""
            }`}
            onClick={() => {
              setActiveReport(key);
              setMessage("");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="report-filter">

        <div className="report-date-field">
          <label>Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={e => {
              setStartDate(e.target.value);
              setMessage("");
            }}
          />
        </div>

        <div className="report-date-field">
          <label>End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={e => {
              setEndDate(e.target.value);
              setMessage("");
            }}
          />
        </div>

        <button
          className="report-generate"
          onClick={generateReport}
        >
          Generate Report
        </button>

      </div>

      {message && (
        <div className="report-message" role="status">
          {message}
        </div>
      )}

      <div className="report-summary">

        {report.cards.map(card => (
          <div
            className="report-summary-card"
            key={card.label}
          >
            <div className="report-card-top">
              <span>{card.label}</span>
              <span className="report-card-icon">
                {card.icon}
              </span>
            </div>

            <h2>{card.value}</h2>
          </div>
        ))}

      </div>

      <div className="report-content">

        <div className="report-chart-card">

          <div className="report-section-heading">
            <h3>{report.title}</h3>
            <span>Overview</span>
          </div>

          <div className="report-chart">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={report.chart}
                margin={{
                  top: 15,
                  right: 10,
                  left: 0,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eee5e0"
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#8c7970" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#8c7970" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={value =>
                    activeReport === "sales"
                      ? `$${value}`
                      : value
                  }
                />

                <Tooltip
                  cursor={{ fill: "#f8f3ef" }}
                  formatter={value => [
                    activeReport === "sales"
                      ? `$${value}`
                      : value,
                    activeReport === "sales"
                      ? "Sales"
                      : "Total",
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e8ddd6",
                  }}
                />

                <Bar
                  dataKey="value"
                  fill="#75444e"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={45}
                />

              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        <div className="report-table-card">

          <div className="report-section-heading">
            <h3>{report.tableTitle}</h3>
          </div>

          <table className="report-table">
            <thead>
              <tr>
                <th>
                  {activeReport === "sales"
                    ? "Product"
                    : "Category"}
                </th>
                <th>{report.column}</th>
              </tr>
            </thead>

            <tbody>
              {report.rows.map(([name, value]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>

      </div>

      <div className="report-footer">
        <span>Keshu Boutique · Sample Report</span>

        <button
          className="report-download"
          onClick={downloadReport}
        >
          ↓ Download CSV
        </button>
      </div>

    </div>
  );
}
