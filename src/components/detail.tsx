import Link from "next/link";
import { ConfirmLine, Disclaimer, WindowPill, WindowRibbon } from "@/components/ui";
import { formatDay, formatWhen } from "@/lib/format";
import type { ScreeningCard } from "@/lib/screenings";
import { classify, windowLabel } from "@/lib/window";
import { deleteScreening, setReminderState, setScreeningStatus } from "@/server/screening-actions";

export function ScreeningDetail({
  screening,
  enabled,
  canWrite,
  canDelete,
  canRemind,
  returnTo,
}: {
  screening: ScreeningCard;
  enabled: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canRemind: boolean;
  returnTo: string;
}) {
  const view = classify(screening.nextDue);
  const headline =
    screening.status === "done"
      ? "Marked done"
      : view.inWindow
        ? "Reminder due"
        : view.kind === "later"
          ? "Later than 30 days"
          : "Outside the window";
  return (
    <article className="stack">
      <header className="page-head">
        <p className="kicker">{headline}</p>
        <h1>{screening.name}</h1>
        <p className="lede">Next due {formatDay(screening.nextDue)}. {windowLabel(view.kind, view.days)}.</p>
      </header>
      <WindowRibbon nextDue={screening.nextDue} />
      <p><WindowPill nextDue={screening.nextDue} status={screening.status} /></p>
      <ConfirmLine />
      {!enabled ? (
        <p className="banner warn">reminderEnabled is off. SCREEN_DUE will not open a new reminder until the flag is on. The window above is still the date fact.</p>
      ) : null}
      {screening.status === "done" ? (
        <p>This screening is marked done, so the desk closes an open reminder. Enter a new next-due date if the clinic schedules another visit.</p>
      ) : view.inWindow ? (
        <p>Today is within 30 days of this date, so a reminder is due while the screening stays scheduled.</p>
      ) : (
        <p>Today is not within 30 days of this date, so it does not open a reminder yet.</p>
      )}
      <section className="card">
        <h2>Date book entry</h2>
        <p>Status: {screening.status}</p>
        <p>Holder: {screening.holder ? `${screening.holder.name} · ${screening.holder.email}` : "Unassigned"}</p>
        <p>Entered by: {screening.enteredBy?.name || "Unknown"}</p>
        <p>Updated {formatWhen(screening.updatedAt)}</p>
        {screening.notes ? <p>{screening.notes}</p> : <p className="hint">No desk note on this row.</p>}
      </section>
      <section className="stack">
        <h2>Reminders</h2>
        {screening.reminders.length ? screening.reminders.map((reminder) => (
          <article className="card" key={reminder.id}>
            <p><span className="pill">{reminder.state}</span> · due {formatDay(reminder.dueOn)}</p>
            <p>{reminder.note}</p>
            {canRemind && reminder.state !== "closed" ? (
              <form className="cluster" action={setReminderState}>
                <input type="hidden" name="id" value={reminder.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                {reminder.state !== "acknowledged" ? <button className="btn" name="state" value="acknowledged" type="submit">Acknowledge</button> : null}
                <button className="btn btn-ghost" name="state" value="closed" type="submit">Close</button>
              </form>
            ) : null}
            {canRemind ? <Link href={`/desk/reminders/${reminder.id}`}>Open reminder</Link> : null}
          </article>
        )) : <p>No reminder row yet. A scheduled date inside 30 days gets one when reminderEnabled is on and SCREEN_DUE runs.</p>}
      </section>
      {canWrite ? (
        <div className="cluster">
          <Link className="btn btn-primary" href={`/desk/screenings/${screening.id}/edit`}>Edit name and date</Link>
          {screening.status === "scheduled" ? (
            <form action={setScreeningStatus}>
              <input type="hidden" name="id" value={screening.id} />
              <input type="hidden" name="status" value="done" />
              <input type="hidden" name="returnTo" value={returnTo} />
              <button className="btn" type="submit">Mark done</button>
            </form>
          ) : (
            <form action={setScreeningStatus}>
              <input type="hidden" name="id" value={screening.id} />
              <input type="hidden" name="status" value="scheduled" />
              <input type="hidden" name="returnTo" value={returnTo} />
              <button className="btn" type="submit">Mark scheduled</button>
            </form>
          )}
        </div>
      ) : null}
      {canDelete ? (
        <form className="card stack" action={deleteScreening}>
          <input type="hidden" name="id" value={screening.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <p>Removing this row also removes its reminders.</p>
          <button className="btn btn-danger" type="submit">Remove from the date book</button>
        </form>
      ) : null}
      <Disclaimer />
    </article>
  );
}
