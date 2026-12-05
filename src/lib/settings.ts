import { prisma } from "./prisma";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function reminderEnabled() {
  return (await getSetting("reminderEnabled", "true")) === "true";
}

export async function clinicProfile() {
  const [name, phone, address, hours] = await Promise.all([
    getSetting("clinicName", "Due Date Clinic"),
    getSetting("clinicPhone", "(555) 014-3030"),
    getSetting("clinicAddress", "30 Harbor Ledger, Suite 4"),
    getSetting("clinicHours", "Monday to Friday, 8:00 to 16:30"),
  ]);
  return { name, phone, address, hours };
}
