import * as XLSX from "xlsx";
import type { Contact, Lead } from "../types";

// ─── CSV Parsing ────────────────────────────────────────────────────────────

export function parseCSV(text: string): Record<string, string>[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = parseCSVLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = (values[idx] ?? "").trim();
    });
    rows.push(row);
  }
  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

export function parseExcel(buffer: ArrayBuffer): Record<string, string>[] {
  const wb = XLSX.read(buffer, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, {
    defval: "",
  });
  return raw.map((r) =>
    Object.fromEntries(
      Object.entries(r).map(([k, v]) => [
        k.toString().trim().toLowerCase(),
        String(v ?? "").trim(),
      ]),
    ),
  );
}

// ─── Leads ──────────────────────────────────────────────────────────────────

const VALID_SOURCES = [
  "Web",
  "Referral",
  "Cold Call",
  "Social",
  "Event",
  "Other",
] as const;
const VALID_STATUSES = [
  "New",
  "Qualifying",
  "Contacted",
  "Converted",
  "Lost",
] as const;

export function rowsToLeads(rows: Record<string, string>[]): Lead[] {
  return rows
    .filter((r) => r.name)
    .map((r, i) => ({
      id: `import_l_${Date.now()}_${i}`,
      name: r.name || "",
      phone: r.phone || "",
      email: r.email || "",
      company: r.company || "",
      source: (VALID_SOURCES as readonly string[]).includes(r.source)
        ? (r.source as Lead["source"])
        : "Other",
      status: (VALID_STATUSES as readonly string[]).includes(r.status)
        ? (r.status as Lead["status"])
        : "New",
      owner: r.owner || "Emily Rodriguez",
      notes: r.notes || "",
      createdAt:
        r.createdat || r.created_at || new Date().toISOString().slice(0, 10),
    }));
}

export function leadsToCSV(leads: Lead[]): string {
  const headers = [
    "name",
    "phone",
    "email",
    "company",
    "source",
    "status",
    "owner",
    "notes",
    "createdAt",
  ];
  const lines = [headers.join(",")];
  for (const l of leads) {
    lines.push(
      headers
        .map((h) => {
          const val = String(
            (l as unknown as Record<string, unknown>)[h] ?? "",
          );
          return val.includes(",") || val.includes('"') || val.includes("\n")
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        })
        .join(","),
    );
  }
  return lines.join("\n");
}

export function leadsTemplateCsv(): string {
  return "name,phone,email,company,source,status,owner,notes\nJohn Doe,+1 555-0100,john@example.com,Acme Corp,Web,New,Emily Rodriguez,Sample lead";
}

// ─── Contacts ────────────────────────────────────────────────────────────────

export function rowsToContacts(rows: Record<string, string>[]): Contact[] {
  return rows
    .filter((r) => r.name)
    .map((r, i) => ({
      id: `import_c_${Date.now()}_${i}`,
      name: r.name || "",
      phone: r.phone || "",
      email: r.email || "",
      whatsapp: r.whatsapp || r.phone || "",
      company: r.company || "",
      address: r.address || "",
      tags: r.tags
        ? r.tags
            .split("|")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      owner: r.owner || "Emily Rodriguez",
      notes: r.notes || "",
      createdAt:
        r.createdat || r.created_at || new Date().toISOString().slice(0, 10),
    }));
}

export function contactsToCSV(contacts: Contact[]): string {
  const headers = [
    "name",
    "phone",
    "email",
    "whatsapp",
    "company",
    "address",
    "tags",
    "owner",
    "notes",
    "createdAt",
  ];
  const lines = [headers.join(",")];
  for (const c of contacts) {
    lines.push(
      headers
        .map((h) => {
          let val: string;
          if (h === "tags") {
            val = (c.tags ?? []).join("|");
          } else {
            val = String((c as unknown as Record<string, unknown>)[h] ?? "");
          }
          return val.includes(",") || val.includes('"') || val.includes("\n")
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        })
        .join(","),
    );
  }
  return lines.join("\n");
}

export function contactsTemplateCsv(): string {
  return "name,phone,email,whatsapp,company,address,tags,owner,notes\nJane Smith,+1 555-0200,jane@example.com,+1 555-0200,Beta Inc,123 Main St,VIP|Premium,Emily Rodriguez,Sample contact";
}

// ─── Download ────────────────────────────────────────────────────────────────

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
