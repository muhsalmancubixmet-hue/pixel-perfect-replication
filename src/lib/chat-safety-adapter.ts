/**
 * Chat Safety & Leakage Admin Adapter (Wired to Django Backend API)
 * -----------------------------------------------------------------
 * Calls `/api/v1/admin/safety-alerts/` and `/api/v1/admin/safety-alerts/<id>/`
 * with clean in-memory fallback if offline.
 */

import { adminApi } from "@/lib/admin-api";

export type SafetyViolationType =
  | "PHONE_NUMBER"
  | "EMAIL_ADDRESS"
  | "EXTERNAL_MESSENGER"
  | "UPI_PAYMENT"
  | "OBFUSCATED_CONTACT";

export type SafetyAlertStatus = "FLAGGED" | "WARNED" | "DISMISSED" | "RESTRICTED";

export interface AdminSafetyAlert {
  id: string;
  portal: "CREATOR_HUB" | "BUSINESS_SUITE";
  senderName: string;
  senderRole: "Creator" | "Business";
  counterpartyName: string;
  campaignTitle: string;
  violations: SafetyViolationType[];
  maskedSnippet: string;
  timestamp: string;
  status: SafetyAlertStatus;
}

const ADAPTER_MODE: "mock" | "api" = "api";

let IN_MEMORY_ALERTS: AdminSafetyAlert[] = [];

function mapBackendAlert(row: any): AdminSafetyAlert {
  return {
    id: String(row.id),
    portal: row.portal || "CREATOR_HUB",
    senderName: row.sender_name || "Platform User",
    senderRole: row.sender_role === "Business" ? "Business" : "Creator",
    counterpartyName: row.counterparty_name || "Counterparty",
    campaignTitle: row.campaign_title || "Collaboration Thread",
    violations: Array.isArray(row.violations) ? row.violations : [],
    maskedSnippet: row.masked_snippet || "",
    timestamp: row.created_at
      ? new Date(row.created_at).toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Recently",
    status: (row.status || "FLAGGED") as SafetyAlertStatus,
  };
}

export const chatSafetyAdapter = {
  async listAlerts(): Promise<AdminSafetyAlert[]> {
    if (ADAPTER_MODE === "api") {
      try {
        const res = await adminApi.getSafetyAlerts();
        const rows = Array.isArray(res) ? res : (res?.results ?? []);
        IN_MEMORY_ALERTS = rows.map(mapBackendAlert);
        return [...IN_MEMORY_ALERTS];
      } catch (err) {
        console.warn("Could not load backend safety alerts:", err);
      }
    }
    return [...IN_MEMORY_ALERTS];
  },

  async updateAlertStatus(id: string, status: SafetyAlertStatus): Promise<AdminSafetyAlert[]> {
    if (ADAPTER_MODE === "api") {
      try {
        await adminApi.moderateSafetyAlert(id, { status });
      } catch (err) {
        console.warn("Failed to persist safety alert status update:", err);
      }
    }
    IN_MEMORY_ALERTS = IN_MEMORY_ALERTS.map((a) => (a.id === id ? { ...a, status } : a));
    return [...IN_MEMORY_ALERTS];
  },
};
