/**
 * DriftLens sample sprint — a realistic, fully deterministic dataset.
 *
 * Project FAL ("Falcon"), Sprint 24, 2026-12-01 → 2026-12-14 (14 days).
 * "Today" for this dataset is 2026-12-10 (day 10 of 14, 9 of 13 elapsed days).
 *
 * Designed so every engine pillar has something real to find:
 *  - Scope creep: 4 issues added mid-sprint, 7 pts on a 36-pt plan (19.4%).
 *  - Pace: 16 of 36 planned points done (44.4%) vs 69.2% of the sprint elapsed.
 *  - Unestimated: 3 of 17 issues have no story points.
 *  - Churn: 4 added + 1 removed on a 10-issue plan (50%).
 *  - Stale: FAL-104 untouched 8 days, FAL-109 untouched 16 days (very stale),
 *    FAL-113 untouched 7 days (boundary: stale is >7 days, so 7 is NOT stale).
 *  - Blocked: FAL-107 blocked 6 days, FAL-112 blocked 3 days.
 *  - Unassigned: FAL-111, FAL-114.
 *  - Focus: Maya has 5 in-progress issues across 3 projects (FAL, PAY, MOB)
 *    — overloaded AND context-switching; she holds 100% of all in-progress
 *    work, so the bus factor is 1.
 *
 * All dates are fixed, so every score is reproducible. The engine takes an
 * explicit `asOf` date; the demo passes "2026-12-10" so the numbers never drift.
 */

export const SAMPLE_AS_OF = "2026-12-10";

export const sampleSnapshot = {
  asOf: SAMPLE_AS_OF,
  sprint: {
    key: "FAL-24",
    name: "Falcon Sprint 24",
    goal: "Ship the new checkout flow and stabilise the payments ledger",
    startDate: "2026-12-01",
    endDate: "2026-12-14",
    plannedPoints: 36,
    plannedCount: 10,
  },
  issues: [
    {
      key: "FAL-101", summary: "Checkout: guest flow happy path", status: "Done",
      assignee: "maya", storyPoints: 5, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-08", blockedDays: 0, blockedBy: null,
      priority: "High", projectKey: "FAL",
    },
    {
      key: "FAL-102", summary: "Checkout: card validation errors", status: "Done",
      assignee: "ravi", storyPoints: 3, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-07", blockedDays: 0, blockedBy: null,
      priority: "Medium", projectKey: "FAL",
    },
    {
      key: "FAL-103", summary: "Ledger: reconcile daily totals", status: "Done",
      assignee: "maya", storyPoints: 8, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null,
      priority: "High", projectKey: "FAL",
    },
    {
      key: "FAL-104", summary: "Ledger: export CSV for finance", status: "To Do",
      assignee: "priya", storyPoints: 2, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-02", blockedDays: 0, blockedBy: null,
      priority: "Low", projectKey: "FAL",
    },
    {
      key: "FAL-105", summary: "Checkout: Apple Pay button", status: "In Progress",
      assignee: "maya", storyPoints: 5, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-10", blockedDays: 0, blockedBy: null,
      priority: "High", projectKey: "FAL",
    },
    {
      key: "FAL-106", summary: "Checkout: address autocomplete", status: "In Progress",
      assignee: "maya", storyPoints: 3, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null,
      priority: "Medium", projectKey: "FAL",
    },
    {
      key: "FAL-107", summary: "Ledger: idempotency key on retries", status: "Blocked",
      assignee: "ravi", storyPoints: 5, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-04", blockedDays: 6, blockedBy: "PAY-88",
      priority: "Highest", projectKey: "FAL",
    },
    {
      key: "FAL-108", summary: "Checkout: 3-D Secure fallback", status: "In Review",
      assignee: "priya", storyPoints: 3, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-28", updatedAt: "2026-12-10", blockedDays: 0, blockedBy: null,
      priority: "Medium", projectKey: "FAL",
    },
    {
      key: "FAL-109", summary: "Ledger: backfill November payouts", status: "To Do",
      assignee: "omar", storyPoints: null, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-11-20", updatedAt: "2026-11-24", blockedDays: 0, blockedBy: null,
      priority: "Medium", projectKey: "FAL",
    },
    {
      key: "FAL-110", summary: "Checkout: gift-card support", status: "To Do",
      assignee: "omar", storyPoints: 2, addedMidSprint: false, removedMidSprint: true,
      createdAt: "2026-11-28", updatedAt: "2026-12-05", blockedDays: 0, blockedBy: null,
      priority: "Low", projectKey: "FAL",
    },
    {
      key: "FAL-111", summary: "Payments: webhook retry policy", status: "To Do",
      assignee: null, storyPoints: null, addedMidSprint: true, removedMidSprint: false,
      createdAt: "2026-12-03", updatedAt: "2026-12-03", blockedDays: 0, blockedBy: null,
      priority: "High", projectKey: "PAY",
    },
    {
      key: "FAL-112", summary: "Mobile: deep-link to checkout", status: "Blocked",
      assignee: "maya", storyPoints: 5, addedMidSprint: true, removedMidSprint: false,
      createdAt: "2026-12-04", updatedAt: "2026-12-07", blockedDays: 3, blockedBy: "MOB-41",
      priority: "Medium", projectKey: "MOB",
    },
    {
      key: "FAL-113", summary: "Ledger: audit log export", status: "To Do",
      assignee: "priya", storyPoints: 2, addedMidSprint: true, removedMidSprint: false,
      createdAt: "2026-12-05", updatedAt: "2026-12-03", blockedDays: 0, blockedBy: null,
      priority: "Low", projectKey: "FAL",
    },
    {
      key: "FAL-114", summary: "Checkout: promo-code stacking", status: "To Do",
      assignee: null, storyPoints: null, addedMidSprint: true, removedMidSprint: false,
      createdAt: "2026-12-06", updatedAt: "2026-12-06", blockedDays: 0, blockedBy: null,
      priority: "Medium", projectKey: "FAL",
    },
    // Extra in-progress work for Maya in other projects (focus / bus-factor signal).
    {
      key: "PAY-91", summary: "Payments: settle disputes queue", status: "In Progress",
      assignee: "maya", storyPoints: 3, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-12-01", updatedAt: "2026-12-10", blockedDays: 0, blockedBy: null,
      priority: "High", projectKey: "PAY",
    },
    {
      key: "MOB-42", summary: "Mobile: push receipt on success", status: "In Progress",
      assignee: "maya", storyPoints: 2, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-12-02", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null,
      priority: "Medium", projectKey: "MOB",
    },
    {
      key: "FAL-115", summary: "Checkout: saved cards list", status: "In Progress",
      assignee: "maya", storyPoints: 2, addedMidSprint: false, removedMidSprint: false,
      createdAt: "2026-12-02", updatedAt: "2026-12-10", blockedDays: 0, blockedBy: null,
      priority: "Low", projectKey: "FAL",
    },
  ],
};
