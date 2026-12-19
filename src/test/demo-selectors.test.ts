import { describe, expect, it } from "vitest";
import { DEMO_BUSINESS_DATE, demoGuests, demoReservations, demoRooms, demoTasks } from "@/lib/demo/seed";
import { getDashboardMetrics, getReservationSubset, getRoomsWithStatus, getSevenDayTrend, roomCharges } from "@/lib/demo/selectors";

describe("clean hotel review baseline", () => {
  it("contains exactly 40 unique physical rooms", () => {
    expect(demoRooms).toHaveLength(40);
    expect(new Set(demoRooms.map((room) => room.number)).size).toBe(40);
  });

  it("starts with all physical rooms vacant and clean", () => {
    const metrics = getDashboardMetrics();
    expect(metrics.totalRooms).toBe(40);
    expect(metrics.occupied).toBe(0);
    expect(metrics.vacant).toBe(40);
    expect(metrics.unavailable).toBe(0);
    expect(metrics.occupancyPercent).toBe(0);
    expect(getRoomsWithStatus()).toHaveLength(40);
    expect(getRoomsWithStatus().every((room) => room.status === "vacant_clean")).toBe(true);
  });

  it("starts with no guests, reservations, arrivals, departures or housekeeping tasks", () => {
    const metrics = getDashboardMetrics();
    expect(demoGuests).toHaveLength(0);
    expect(demoReservations).toHaveLength(0);
    expect(demoTasks).toHaveLength(0);
    expect(metrics.arrivals).toBe(0);
    expect(metrics.departures).toBe(0);
    expect(metrics.dueIn).toBe(0);
    expect(metrics.dueOut).toBe(0);
    expect(metrics.inHouseGuests).toBe(0);
    expect(metrics.inHouseRooms).toBe(0);
    expect(metrics.reservations).toBe(0);
    expect(metrics.pendingTasks).toBe(0);
    expect(getReservationSubset("in-house")).toHaveLength(0);
    expect(getReservationSubset("due-in")).toHaveLength(0);
    expect(getReservationSubset("due-out")).toHaveLength(0);
    expect(getReservationSubset("on-books")).toHaveLength(0);
  });

  it("starts with no room charges, payments or room revenue", () => {
    const metrics = getDashboardMetrics();
    const todayCharges = roomCharges.filter((charge) => charge.businessDate === DEMO_BUSINESS_DATE);
    const trend = getSevenDayTrend();
    expect(roomCharges).toHaveLength(0);
    expect(todayCharges).toHaveLength(0);
    expect(metrics.roomRevenueMinor).toBe(0);
    expect(trend.every((day) => day.occupied === 0 && day.revenueMinor === 0)).toBe(true);
  });
});
