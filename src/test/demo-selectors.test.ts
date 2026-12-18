import { describe, expect, it } from "vitest";
import { DEMO_BUSINESS_DATE, demoReservations, demoRooms, demoTasks } from "@/lib/demo/seed";
import { getDashboardMetrics, getReservationSubset, getRoomsWithStatus, getSevenDayTrend, roomCharges } from "@/lib/demo/selectors";

describe("coherent hotel demo dataset", () => {
  it("contains exactly 40 unique physical rooms", () => {
    expect(demoRooms).toHaveLength(40);
    expect(new Set(demoRooms.map((room) => room.number)).size).toBe(40);
  });

  it("reconciles occupied, vacant and unavailable rooms with the physical inventory", () => {
    const metrics = getDashboardMetrics();
    expect(metrics.occupied).toBe(18);
    expect(metrics.vacant).toBe(20);
    expect(metrics.unavailable).toBe(2);
    expect(metrics.occupied + metrics.vacant + metrics.unavailable).toBe(40);
    expect(metrics.occupancyPercent).toBe(45);
    expect(getRoomsWithStatus()).toHaveLength(40);
  });

  it("derives arrival, departure, due-in and due-out queues from the same stays", () => {
    const metrics = getDashboardMetrics();
    expect(metrics.arrivals).toBe(8);
    expect(metrics.departures).toBe(8);
    expect(metrics.dueIn).toBe(6);
    expect(metrics.dueOut).toBe(5);
    expect(getReservationSubset("in-house")).toHaveLength(metrics.inHouseRooms);
    expect(metrics.inHouseGuests).toBe(40);
    expect(metrics.pendingTasks).toBe(demoTasks.length);
  });

  it("uses current stay room charges for today's room revenue and trend endpoint", () => {
    const metrics = getDashboardMetrics();
    const todayCharges = roomCharges.filter((charge) => charge.businessDate === DEMO_BUSINESS_DATE);
    const trend = getSevenDayTrend();
    expect(todayCharges).toHaveLength(metrics.occupied);
    expect(todayCharges.reduce((sum, charge) => sum + charge.amountMinor, 0)).toBe(metrics.roomRevenueMinor);
    expect(trend.at(-1)?.occupied).toBe(metrics.occupied);
    expect(trend.at(-1)?.revenueMinor).toBe(metrics.roomRevenueMinor);
  });

  it("has no overlapping active room allocations in the demo seed", () => {
    const allocations = demoReservations.filter(
      (reservation) => reservation.roomNumber && !["cancelled", "no_show", "checked_out"].includes(reservation.status),
    );
    for (let left = 0; left < allocations.length; left += 1) {
      for (let right = left + 1; right < allocations.length; right += 1) {
        const a = allocations[left];
        const b = allocations[right];
        if (!a || !b || a.roomNumber !== b.roomNumber) continue;
        const overlaps = a.arrival < b.departure && b.arrival < a.departure;
        expect(overlaps, `${a.confirmationCode} overlaps ${b.confirmationCode}`).toBe(false);
      }
    }
  });
});
