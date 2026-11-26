/**
 * Plug-and-Play Chat Safety & Leakage Admin Adapter
 * -------------------------------------------------
 * Current Mode: "mock" (in-memory session alerts for frontend verification).
 * Backend Wiring Mode: Switch `ADAPTER_MODE = "api"` and call
 * `/api/v1/admin/safety-alerts/` once Django endpoint is added.
 */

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

const ADAPTER_MODE: "mock" | "api" = "mock";

let IN_MEMORY_ALERTS: AdminSafetyAlert[] = [
  {
    id: "safe-101",
    portal: "BUSINESS_SUITE",
    senderName: "Urban Bites Kochi",
    senderRole: "Business",
    counterpartyName: "Ananya Nair (@ananya)",
    campaignTitle: "Onam Special Menu Reel",
    violations: ["PHONE_NUMBER", "EXTERNAL_MESSENGER"],
    maskedSnippet: "Hey, whatsapp me directly on 9847****** so we can finalize offline...",
    timestamp: "12 mins ago",
    status: "FLAGGED",
  },
  {
    id: "safe-102",
    portal: "CREATOR_HUB",
    senderName: "Rohan Vlogs (@rohanv)",
    senderRole: "Creator",
    counterpartyName: "Kalyan Silks",
    campaignTitle: "Festive Lookbook Collab",
    violations: ["UPI_PAYMENT"],
    maskedSnippet: "Send advance token directly to my gpay rohan****@okicici without escrow",
    timestamp: "1 hour ago",
    status: "FLAGGED",
  },
  {
    id: "safe-103",
    portal: "BUSINESS_SUITE",
    senderName: "GlowCare Cosmetics",
    senderRole: "Business",
    counterpartyName: "Diya Menon (@diya_m)",
    campaignTitle: "Serum Launch UGC",
    violations: ["EMAIL_ADDRESS"],
    maskedSnippet: "Share raw clips to manager[at]glowcare[dot]in before Friday",
    timestamp: "3 hours ago",
    status: "WARNED",
  },
];

export const chatSafetyAdapter = {
  async listAlerts(): Promise<AdminSafetyAlert[]> {
    if (ADAPTER_MODE === "api") {
      // const res = await apiClient.get("/admin/safety-alerts/");
      // return res.data.results;
    }
    return [...IN_MEMORY_ALERTS];
  },

  async updateAlertStatus(id: string, status: SafetyAlertStatus): Promise<AdminSafetyAlert[]> {
    if (ADAPTER_MODE === "api") {
      // await apiClient.patch(`/admin/safety-alerts/${id}/`, { status });
    }
    IN_MEMORY_ALERTS = IN_MEMORY_ALERTS.map((a) => (a.id === id ? { ...a, status } : a));
    return [...IN_MEMORY_ALERTS];
  },
};
