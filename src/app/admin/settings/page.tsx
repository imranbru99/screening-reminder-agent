import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { one, type Query } from "@/lib/query";
import { requireAdmin } from "@/lib/session";
import { clinicProfile, reminderEnabled } from "@/lib/settings";
import { updateSettings } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const [clinic, enabled] = await Promise.all([clinicProfile(), reminderEnabled()]);
  const writable = hasPerm(actor, "settings.write");
  return (
    <>
      <PageHead kicker="Settings" title="Clinic card and reminderEnabled" lede="The flag gates SCREEN_DUE. Dates on the desk do not disappear when it is off." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="card stack" action={updateSettings}>
        <label>Clinic name<input name="clinicName" defaultValue={clinic.name} disabled={!writable} required /></label>
        <label>Phone<input name="clinicPhone" defaultValue={clinic.phone} disabled={!writable} /></label>
        <label>Address<input name="clinicAddress" defaultValue={clinic.address} disabled={!writable} /></label>
        <label>Hours<input name="clinicHours" defaultValue={clinic.hours} disabled={!writable} /></label>
        <label className="check">
          <input type="checkbox" name="reminderEnabled" defaultChecked={enabled} disabled={!writable} />
          reminderEnabled
        </label>
        <p className="hint">When this box is clear, the flag is off and SCREEN_DUE does not write reminders.</p>
        {writable ? <button className="btn btn-primary" type="submit">Save settings</button> : <p>Your role cannot change settings.</p>}
      </form>
    </>
  );
}
