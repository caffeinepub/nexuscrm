import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowUpRight,
  Briefcase,
  DollarSign,
  Mail,
  MessageCircle,
  Phone,
  PhoneCall,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  dashboardChartData,
  mockActivityFeed,
  mockDeals,
  mockLeads,
} from "../data/mockData";
import type { DealStage, LeadStatus } from "../types";

const statusColors: Record<LeadStatus, string> = {
  New: "bg-blue-100 text-blue-700",
  Qualifying: "bg-amber-100 text-amber-700",
  Contacted: "bg-green-100 text-green-700",
  Converted: "bg-emerald-100 text-emerald-700",
  Lost: "bg-red-100 text-red-700",
};

const stageColors: Record<DealStage, string> = {
  Prospecting: "bg-blue-100 text-blue-700",
  Qualification: "bg-purple-100 text-purple-700",
  Proposal: "bg-amber-100 text-amber-700",
  Negotiation: "bg-orange-100 text-orange-700",
  "Closed Won": "bg-green-100 text-green-700",
};

const pipelineStages: DealStage[] = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
];

const kpiCards = [
  {
    title: "Today's Calls",
    value: "24",
    delta: "+12%",
    icon: Phone,
    color: "oklch(var(--crm-blue))",
    bg: "oklch(0.93 0.04 258)",
  },
  {
    title: "New Leads",
    value: "18",
    delta: "+8%",
    icon: Users,
    color: "oklch(var(--crm-green))",
    bg: "oklch(0.93 0.05 145)",
  },
  {
    title: "Open Opportunities",
    value: "47",
    delta: "+5%",
    icon: Briefcase,
    color: "oklch(0.65 0.16 290)",
    bg: "oklch(0.93 0.05 290)",
  },
  {
    title: "Pipeline Value",
    value: "$284,500",
    delta: "+15%",
    icon: DollarSign,
    color: "oklch(var(--crm-amber))",
    bg: "oklch(0.96 0.05 70)",
  },
];

const activityIcons: Record<string, React.FC<{ className?: string }>> = {
  call: Phone,
  lead: Users,
  deal: Briefcase,
  followup: TrendingUp,
  document: Briefcase,
};

function formatTime(ts: string) {
  return ts.split(" ")[1] || ts;
}

export default function Dashboard() {
  const recentLeads = mockLeads.slice(0, 6);
  const [hoveredCall, setHoveredCall] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Live Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Welcome back, Sarah. Here's what's happening today.
        </p>
      </div>

      {/* KPI Cards */}
      <section data-ocid="dashboard.section">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          1 · Live Performance
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Card
                className="shadow-card border-border"
                data-ocid={`dashboard.kpi.card.${i + 1}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">
                        {card.title}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {card.value}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1">
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          style={{ color: "oklch(var(--crm-green))" }}
                        />
                        <span
                          className="text-xs font-semibold"
                          style={{ color: "oklch(var(--crm-green))" }}
                        >
                          {card.delta}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          vs last week
                        </span>
                      </div>
                    </div>
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ background: card.bg }}
                    >
                      <card.icon
                        className="h-5 w-5"
                        style={{ color: card.color }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Line Chart */}
        <Card
          className="shadow-card border-border xl:col-span-2"
          data-ocid="dashboard.chart.card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Leads & Revenue Trend (7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={dashboardChartData}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.52 0.18 258)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.52 0.18 258)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.62 0.16 145)"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.62 0.16 145)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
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
                  yAxisId="left"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    border: "1px solid oklch(0.88 0.012 234)",
                  }}
                  formatter={(value, name) => [
                    name === "revenue"
                      ? `$${Number(value).toLocaleString()}`
                      : value,
                    name === "revenue" ? "Revenue" : "Leads",
                  ]}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="leads"
                  stroke="oklch(0.52 0.18 258)"
                  strokeWidth={2}
                  fill="url(#colorLeads)"
                  dot={false}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="revenue"
                  stroke="oklch(0.62 0.16 145)"
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card
          className="shadow-card border-border"
          data-ocid="dashboard.activity.card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Activity Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {mockActivityFeed.map((item, i) => {
                const Icon = activityIcons[item.type] || Briefcase;
                return (
                  <div
                    key={item.id}
                    className="flex gap-3 px-4 py-3"
                    data-ocid={`dashboard.activity.item.${i + 1}`}
                  >
                    <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                      <Icon className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-foreground leading-snug line-clamp-2">
                        {item.description}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {item.agent} · {formatTime(item.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leads Table + Pipeline */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Recent Leads */}
        <Card
          className="shadow-card border-border xl:col-span-2"
          data-ocid="dashboard.leads.card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              2 · Recent Leads
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    className="border-b"
                    style={{ background: "oklch(0.97 0.005 234)" }}
                  >
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Company
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Owner
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentLeads.map((lead, i) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-accent/50 transition-colors"
                      data-ocid={`dashboard.leads.item.${i + 1}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback
                              className="text-[10px] font-bold text-white"
                              style={{ background: "oklch(var(--crm-blue))" }}
                            >
                              {lead.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-foreground">
                            {lead.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {lead.company}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusColors[lead.status]}`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {lead.owner.split(" ")[0]}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <a
                            href={`tel:${lead.phone}`}
                            className="flex h-6 w-6 items-center justify-center rounded hover:bg-blue-50 transition-colors"
                            title="Call"
                            onMouseEnter={() =>
                              setHoveredCall(`call-${lead.id}`)
                            }
                            onMouseLeave={() => setHoveredCall(null)}
                            data-ocid={`dashboard.lead.call_button.${i + 1}`}
                          >
                            <PhoneCall
                              className="h-3.5 w-3.5"
                              style={{
                                color:
                                  hoveredCall === `call-${lead.id}`
                                    ? "oklch(var(--crm-blue))"
                                    : "oklch(0.55 0.02 240)",
                              }}
                            />
                          </a>
                          <a
                            href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex h-6 w-6 items-center justify-center rounded hover:bg-green-50 transition-colors"
                            title="WhatsApp"
                            data-ocid={`dashboard.lead.whatsapp_button.${i + 1}`}
                          >
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              style={{ color: "oklch(0.55 0.02 240)" }}
                            />
                          </a>
                          <a
                            href={`mailto:${lead.email}`}
                            className="flex h-6 w-6 items-center justify-center rounded hover:bg-purple-50 transition-colors"
                            title="Email"
                            data-ocid={`dashboard.lead.email_button.${i + 1}`}
                          >
                            <Mail
                              className="h-3.5 w-3.5"
                              style={{ color: "oklch(0.55 0.02 240)" }}
                            />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Pipeline Kanban Mini */}
        <Card
          className="shadow-card border-border"
          data-ocid="dashboard.pipeline.card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              3 · Sales Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5">
            {pipelineStages.map((stage) => {
              const stageDeals = mockDeals.filter((d) => d.stage === stage);
              const totalValue = stageDeals.reduce(
                (sum, d) => sum + d.value,
                0,
              );
              return (
                <div
                  key={stage}
                  className="rounded-lg border p-3"
                  style={{ background: "oklch(0.97 0.005 234)" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-foreground">
                      {stage}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${stageColors[stage]}`}
                    >
                      {stageDeals.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    ${totalValue.toLocaleString()}
                  </p>
                  <div className="mt-2 space-y-1">
                    {stageDeals.slice(0, 2).map((deal) => (
                      <div
                        key={deal.id}
                        className="truncate text-[11px] text-foreground font-medium"
                      >
                        {deal.title}
                      </div>
                    ))}
                    {stageDeals.length > 2 && (
                      <div className="text-[10px] text-muted-foreground">
                        +{stageDeals.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
