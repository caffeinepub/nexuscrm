import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpDown, Download } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Funnel,
  FunnelChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  agentPerformanceData,
  dashboardChartData,
  dispositionBreakdownData,
  leadSourceData,
  mockLeads,
  pipelineStageData,
  weeklyCallsData,
} from "../data/mockData";

const COLORS = [
  "oklch(0.52 0.18 258)",
  "oklch(0.62 0.16 145)",
  "oklch(0.75 0.15 70)",
  "oklch(0.6 0.22 22)",
  "oklch(0.65 0.16 290)",
  "oklch(0.68 0.18 45)",
];

type SortDir = "asc" | "desc";
type AgentKey = keyof (typeof agentPerformanceData)[0];

export default function Reports() {
  const [sortKey, setSortKey] = useState<AgentKey>("calls");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function toggleSort(key: AgentKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sortedAgents = [...agentPerformanceData].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === "number" && typeof bv === "number") {
      return sortDir === "asc" ? av - bv : bv - av;
    }
    return 0;
  });

  function exportCSV(data: object[], filename: string) {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const rows = data.map((row) =>
      headers
        .map((h) => JSON.stringify((row as Record<string, unknown>)[h] ?? ""))
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filename}`);
  }

  const totalRevenue = agentPerformanceData.reduce((s, a) => s + a.revenue, 0);
  const totalCalls = agentPerformanceData.reduce((s, a) => s + a.calls, 0);
  const totalDeals = agentPerformanceData.reduce(
    (s, a) => s + a.dealsClosed,
    0,
  );
  const totalLeads = agentPerformanceData.reduce((s, a) => s + a.leadsAdded, 0);

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Comprehensive performance insights
        </p>
      </div>

      <Tabs defaultValue="overview" data-ocid="reports.tabs">
        <TabsList className="h-9">
          <TabsTrigger
            value="overview"
            className="text-xs"
            data-ocid="reports.overview.tab"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="leads"
            className="text-xs"
            data-ocid="reports.leads.tab"
          >
            Lead Reports
          </TabsTrigger>
          <TabsTrigger
            value="calls"
            className="text-xs"
            data-ocid="reports.calls.tab"
          >
            Call Reports
          </TabsTrigger>
          <TabsTrigger
            value="pipeline"
            className="text-xs"
            data-ocid="reports.pipeline.tab"
          >
            Pipeline
          </TabsTrigger>
          <TabsTrigger
            value="agents"
            className="text-xs"
            data-ocid="reports.agents.tab"
          >
            Agent Performance
          </TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: "Total Revenue",
                value: `$${totalRevenue.toLocaleString()}`,
              },
              { label: "Total Calls", value: totalCalls },
              { label: "Deals Closed", value: totalDeals },
              { label: "Leads Added", value: totalLeads },
            ].map((stat) => (
              <Card key={stat.label} className="shadow-card">
                <CardContent className="p-5">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Lead Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={leadSourceData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.93 0.008 234)"
                    />
                    <XAxis
                      dataKey="source"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Bar
                      dataKey="count"
                      fill="oklch(0.52 0.18 258)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Pipeline Stages</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pipelineStageData}
                      dataKey="count"
                      nameKey="stage"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ stage }) => stage}
                    >
                      {pipelineStageData.map((entry, i) => (
                        <Cell
                          key={entry.stage}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Weekly Call Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={weeklyCallsData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.93 0.008 234)"
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Line
                    type="monotone"
                    dataKey="calls"
                    stroke="oklch(0.52 0.18 258)"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lead Reports */}
        <TabsContent value="leads" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => exportCSV(mockLeads, "leads_report.csv")}
              className="text-xs"
              data-ocid="reports.leads.export_button"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
            </Button>
          </div>
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Leads by Source</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={leadSourceData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.93 0.008 234)"
                  />
                  <XAxis
                    dataKey="source"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar
                    dataKey="count"
                    fill="oklch(0.52 0.18 258)"
                    radius={[4, 4, 0, 0]}
                    name="Count"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="shadow-card overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Source Conversion Rates</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    className="border-b"
                    style={{ background: "oklch(0.97 0.005 234)" }}
                  >
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Source
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Total Leads
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Converted
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Conv. Rate
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Share
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {leadSourceData.map((row, i) => {
                    const converted = Math.round(row.count * 0.18);
                    return (
                      <tr
                        key={row.source}
                        className="hover:bg-accent/30"
                        data-ocid={`reports.leads.item.${i + 1}`}
                      >
                        <td className="px-4 py-3 font-medium">{row.source}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {row.count}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {converted}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-green-700 font-medium">
                            {((converted / row.count) * 100).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {row.pct}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Call Reports */}
        <TabsContent value="calls" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                exportCSV(dispositionBreakdownData, "calls_report.csv")
              }
              className="text-xs"
              data-ocid="reports.calls.export_button"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
            </Button>
          </div>
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Disposition Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dispositionBreakdownData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.93 0.008 234)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {dispositionBreakdownData.map((entry, i) => (
                      <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="shadow-card overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Agent Call Volume</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    className="border-b"
                    style={{ background: "oklch(0.97 0.005 234)" }}
                  >
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Agent
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Total Calls
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Interested
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Not Interested
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Callback
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {agentPerformanceData.map((a, i) => (
                    <tr
                      key={a.agent}
                      className="hover:bg-accent/30"
                      data-ocid={`reports.calls.item.${i + 1}`}
                    >
                      <td className="px-4 py-3 font-medium">{a.agent}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.calls}
                      </td>
                      <td className="px-4 py-3 text-green-700 font-medium">
                        {Math.round(a.calls * 0.28)}
                      </td>
                      <td className="px-4 py-3 text-red-600">
                        {Math.round(a.calls * 0.18)}
                      </td>
                      <td className="px-4 py-3 text-blue-600">
                        {Math.round(a.calls * 0.22)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pipeline Reports */}
        <TabsContent value="pipeline" className="mt-4 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  Pipeline Stage Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={pipelineStageData} layout="vertical">
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.93 0.008 234)"
                    />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={90}
                    />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Bar
                      dataKey="count"
                      fill="oklch(0.52 0.18 258)"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  Avg Deal Value by Stage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={pipelineStageData.map((d) => ({
                      ...d,
                      avg: Math.round(d.value / d.count),
                    }))}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.93 0.008 234)"
                    />
                    <XAxis
                      dataKey="stage"
                      tick={{ fontSize: 9 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderRadius: 8 }}
                      formatter={(v) => [
                        `$${Number(v).toLocaleString()}`,
                        "Avg Value",
                      ]}
                    />
                    <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
                      {pipelineStageData.map((entry, i) => (
                        <Cell
                          key={entry.stage}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          <Card className="shadow-card overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Stage Metrics</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    className="border-b"
                    style={{ background: "oklch(0.97 0.005 234)" }}
                  >
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Stage
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Deals
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Total Value
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Avg Value
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Win Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {pipelineStageData.map((s, i) => (
                    <tr
                      key={s.stage}
                      className="hover:bg-accent/30"
                      data-ocid={`reports.pipeline.item.${i + 1}`}
                    >
                      <td className="px-4 py-3 font-medium">{s.stage}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {s.count}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        ${s.value.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        ${Math.round(s.value / s.count).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="font-medium"
                          style={{
                            color:
                              s.stage === "Closed Won"
                                ? "oklch(var(--crm-green))"
                                : "oklch(0.55 0.02 240)",
                          }}
                        >
                          {s.stage === "Closed Won"
                            ? "100%"
                            : `${Math.round((1 / (6 - i)) * 100)}%`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Agent Performance */}
        <TabsContent value="agents" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                exportCSV(agentPerformanceData, "agent_performance.csv")
              }
              className="text-xs"
              data-ocid="reports.agents.export_button"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
            </Button>
          </div>
          <Card className="shadow-card overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                Agent Performance (Click headers to sort)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    className="border-b"
                    style={{ background: "oklch(0.97 0.005 234)" }}
                  >
                    {(
                      [
                        { key: "agent", label: "Agent" },
                        { key: "calls", label: "Calls Made" },
                        { key: "leadsAdded", label: "Leads Added" },
                        { key: "dealsClosed", label: "Deals Closed" },
                        { key: "revenue", label: "Revenue" },
                        { key: "followUps", label: "Follow-ups" },
                      ] as { key: AgentKey; label: string }[]
                    ).map(({ key, label }) => (
                      <th
                        key={key}
                        className="px-4 py-3 text-left font-semibold text-muted-foreground cursor-pointer hover:text-foreground whitespace-nowrap"
                        onClick={() => toggleSort(key)}
                        onKeyDown={(e) => e.key === "Enter" && toggleSort(key)}
                        data-ocid={`reports.agents.sort.${key}`}
                      >
                        <div className="flex items-center gap-1">
                          {label}
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sortedAgents.map((a, i) => (
                    <tr
                      key={a.agent}
                      className="hover:bg-accent/30"
                      data-ocid={`reports.agents.item.${i + 1}`}
                    >
                      <td className="px-4 py-3 font-medium">{a.agent}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.calls}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.leadsAdded}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.dealsClosed}
                      </td>
                      <td
                        className="px-4 py-3 font-medium"
                        style={{ color: "oklch(var(--crm-green))" }}
                      >
                        ${a.revenue.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.followUps}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Revenue by Agent</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={agentPerformanceData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.93 0.008 234)"
                  />
                  <XAxis
                    dataKey="agent"
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => v.split(" ")[0]}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    formatter={(v) => [
                      `$${Number(v).toLocaleString()}`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                    {agentPerformanceData.map((entry, i) => (
                      <Cell
                        key={entry.agent}
                        fill={COLORS[i % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
