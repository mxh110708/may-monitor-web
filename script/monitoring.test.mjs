import { test } from "node:test";
import assert from "node:assert/strict";
import { nodeStatus, monitoringError } from "../src/utils/monitoringStatus.ts";
import {
  buildBillingExpiredAtPayload,
  formatBillingExpiredAtDate,
} from "../src/pages/admin/servers/billingExpiry.ts";

test("missing, stale, offline and invalid measurements remain distinct", () => {
  const now = Date.now();
  const value = { time: new Date(now).toISOString(), online: true, cpu: 1, ram: 1024, swap: 0, disk: 10, load: 0, load5: 0, load15: 0, net_out: 0, net_in: 0, net_total_up: 1, net_total_down: 2, connections: 0, connections_udp: 0, uptime: 1, process: 12 };
  assert.equal(nodeStatus(undefined, now), "waiting");
  assert.equal(nodeStatus(value, now), "online");
  assert.equal(nodeStatus({ ...value, online: false }, now), "offline");
  assert.equal(nodeStatus({ ...value, time: new Date(now - 91000).toISOString() }, now), "stale");
  assert.equal(nodeStatus({ ...value, cpu: undefined }, now), "invalid");
  assert.equal(nodeStatus({ ...value, cpu: NaN }, now), "invalid");
  assert.equal(nodeStatus({ ...value, time: new Date(now + 6000).toISOString() }, now), "stale");
});
test("auth failures are separate from service availability", () => {
  assert.equal(monitoringError({ code: -32041 }), "auth_error");
  assert.equal(monitoringError({ status: 401 }), "auth_error");
  assert.equal(monitoringError(new Error("network")), "unreachable");
});

test("billing edits preserve UTC time, including milliseconds", () => {
  const original = "2026-12-23T23:02:03.456+08:00";
  assert.equal(formatBillingExpiredAtDate(original), "2026-12-23");
  assert.equal(buildBillingExpiredAtPayload("2026-12-23", original), "2026-12-23T15:02:03.456Z");
  assert.equal(buildBillingExpiredAtPayload("2027-01-31", original), "2027-01-31T15:02:03.456Z");
  assert.equal(buildBillingExpiredAtPayload("0001-01-01", original), "0001-01-01T00:00:00.000Z");
  assert.equal(buildBillingExpiredAtPayload("", original), null);
  assert.equal(formatBillingExpiredAtDate("invalid"), "0001-01-01");
});

import { scheduleFields, trafficPayload, trafficModes, decimalQuota, quotaText } from "../src/pages/admin/servers/traffic.ts";

test("traffic schedule stays independent of expiry and preserves five modes", () => {
  assert.deepEqual(trafficModes, ["sum", "max", "min", "up", "down"]);
  const form = scheduleFields({});
  assert.deepEqual(trafficPayload(form), {traffic_reset: "none"});
  form.cycle = "monthly";
  assert.equal(trafficPayload(form), null);
  form.anchor = "2027-01-05T00:00";
  form.calibration = "123.45";
  assert.equal(trafficPayload(form).traffic_calibration, 123450000000);
  form.cycle = "days";
  form.days = "0";
  assert.equal(trafficPayload(form), null);
  form.days = "28";
  assert.equal(trafficPayload(form).traffic_days, 28);
  form.zone = "unknown/not-a-zone";
  assert.equal(trafficPayload(form), null);
  assert.equal(decimalQuota("2 TB"), 2e12);
  assert.equal(decimalQuota("2 TiB"), undefined);
  assert.equal(quotaText(1e12), "1 TB");
});
