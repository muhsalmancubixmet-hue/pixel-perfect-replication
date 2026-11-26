/**
 * Plug-and-Play Plan Builder Admin Adapter
 * ----------------------------------------
 * Handles Create / Edit / Toggle for Subscription Plans in frontend memory
 * with graceful API pass-through when backend endpoint is connected.
 */

import type { Plan } from "@/data/types";

export interface PlanInput {
  name: string;
  audience: "Influencer" | "Business";
  price: number;
  features: string[];
  status?: Plan["status"];
}

export const planAdminAdapter = {
  createLocalPlan(input: PlanInput): Plan {
    return {
      id: `plan-${Date.now()}`,
      name: input.name.trim(),
      audience: input.audience,
      price: Number(input.price) || 0,
      currency: "INR",
      interval: "monthly",
      status: input.status || "active",
      features: input.features.length > 0 ? input.features : ["Standard platform access"],
      activeUsers: 0,
      monthlyRevenue: 0,
    };
  },
};
