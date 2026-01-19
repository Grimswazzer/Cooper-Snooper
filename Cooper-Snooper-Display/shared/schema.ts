import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We'll store tracking history or settings if needed, 
// though most data is real-time from BLE.
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  simulationMode: boolean("simulation_mode").default(false),
  dashboardTitle: text("dashboard_title").default("COOPER SNOOPER"),
  mockData: jsonb("mock_data"), // To store mock simulation parameters
});

export const insertSettingsSchema = createInsertSchema(settings);

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;

// === BLE Data Structure ===
// Not a DB table, but shared type for the application
export const trackingDataSchema = z.object({
  dogSatellites: z.number(),
  mySatellites: z.number(),
  bearingToDog: z.number(), // 0-360 degrees
  phoneHeading: z.number(), // 0-360 degrees (from device compass)
  dogSpeed: z.number(), // km/h or mph
  dogDistance: z.number(), // meters
  lastUpdate: z.number(), // timestamp
});

export type TrackingData = z.infer<typeof trackingDataSchema>;
