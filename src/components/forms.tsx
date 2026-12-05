import type { ScreeningCard } from "@/lib/screenings";
import { toDateInput } from "@/lib/format";
import { CONFIRM } from "@/lib/constants";
import { createScreening, updateScreening } from "@/server/screening-actions";
import { login, register, updateProfile } from "@/server/auth-actions";
import { createUser, updateUser } from "@/server/admin-actions";
import { sendContact } from "@/server/content-actions";

type Person = { id: string; name: string; email: string };

export function LoginForm({ next }: { next: string }) {
  return (
    <form className="card stack" action={login}>
      <input type="hidden" name="next" value={next} />
      <label>Email<input name="email" type="email" autoComplete="username" required defaultValue="staff@duedate.test" /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="btn btn-primary" type="submit">Sign in</button>
    </form>
  );
}

export function RegisterForm() {
  return (
    <form className="card stack" action={register}>
      <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
      <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required minLength={8} /></label>
      <p className="hint">This creates a personal date page. The desk still enters screening names and next-due dates.</p>
      <button className="btn btn-primary" type="submit">Create the login</button>
    </form>
  );
}

export function ContactForm() {
  return (
    <form className="card stack" action={sendContact}>
      <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Practice<input name="practice" maxLength={120} placeholder="Harbor Ledger" /></label>
      <label>Topic
        <select name="topic" defaultValue="date-book">
          <option value="date-book">Date book demo</option>
          <option value="pricing">Pricing</option>
          <option value="partnership">Partnership</option>
          <option value="other">Something else</option>
        </select>
      </label>
      <label>Message<textarea name="message" required minLength={12} maxLength={2000} placeholder="Ask about the date book. We do not answer clinical questions." /></label>
      <button className="btn btn-primary" type="submit">Send</button>
    </form>
  );
}

export function ScreeningForm({
  mode,
  users,
  screening,
  returnTo,
}: {
  mode: "create" | "edit";
  users: Person[];
  screening?: ScreeningCard;
  returnTo: string;
}) {
  return (
    <form className="card stack" action={mode === "create" ? createScreening : updateScreening}>
      <input type="hidden" name="returnTo" value={returnTo} />
      {screening ? <input type="hidden" name="id" value={screening.id} /> : null}
      <label>Screening name
        <input name="name" required minLength={2} maxLength={120} defaultValue={screening?.name || ""} placeholder="Hearing check" />
      </label>
      <p className="hint">A label the clinic already uses. This field is not a result, and the desk does not attach or read an image.</p>
      <label>Next-due date
        <input type="date" name="nextDue" required defaultValue={screening ? toDateInput(screening.nextDue) : ""} />
      </label>
      <label>Status
        <select name="status" defaultValue={screening?.status || "scheduled"}>
          <option value="scheduled">scheduled</option>
          <option value="done">done</option>
        </select>
      </label>
      <label>Holder
        <select name="holderId" defaultValue={screening?.holderId || ""}>
          <option value="">Unassigned</option>
          {users.map((person) => (
            <option key={person.id} value={person.id}>{person.name} · {person.email}</option>
          ))}
        </select>
      </label>
      <label>Notes
        <textarea name="notes" maxLength={2000} defaultValue={screening?.notes || ""} />
      </label>
      <p className="confirm">{CONFIRM}</p>
      <button className="btn btn-primary" type="submit">{mode === "create" ? "Save on the date book" : "Save changes"}</button>
    </form>
  );
}

export function ProfileForm({ user }: { user: { name: string; phone: string; theme: string; email: string } }) {
  return (
    <form className="card stack" action={updateProfile}>
      <p className="hint">{user.email}</p>
      <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={user.name} /></label>
      <label>Phone<input name="phone" defaultValue={user.phone} maxLength={40} /></label>
      <label>Theme
        <select name="theme" defaultValue={user.theme}>
          <option value="system">system</option>
          <option value="light">light cream</option>
          <option value="dark">dark navy</option>
        </select>
      </label>
      <label>New password <span className="hint">Leave blank to keep the current one.</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} />
      </label>
      <button className="btn btn-primary" type="submit">Save profile</button>
    </form>
  );
}

export function UserForm({
  mode,
  roles,
  user,
}: {
  mode: "create" | "edit";
  roles: { id: string; key: string; name: string }[];
  user?: { id: string; name: string; email: string; title: string; phone: string; roleId: string; active: boolean };
}) {
  return (
    <form className="card stack" action={mode === "create" ? createUser : updateUser}>
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={user?.name || ""} /></label>
      <label>Email<input name="email" type="email" required defaultValue={user?.email || ""} /></label>
      <label>Title<input name="title" maxLength={80} defaultValue={user?.title || ""} /></label>
      <label>Phone<input name="phone" maxLength={40} defaultValue={user?.phone || ""} /></label>
      <label>Role
        <select name="roleId" defaultValue={user?.roleId || roles[0]?.id} required>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>{role.name} ({role.key})</option>
          ))}
        </select>
      </label>
      <label>{mode === "create" ? "Password" : "New password"}
        <input name="password" type="password" autoComplete="new-password" required={mode === "create"} minLength={mode === "create" ? 8 : undefined} />
      </label>
      {mode === "edit" ? (
        <label className="check"><input type="checkbox" name="active" defaultChecked={user?.active !== false} /> Active login</label>
      ) : null}
      <button className="btn btn-primary" type="submit">{mode === "create" ? "Create login" : "Save login"}</button>
    </form>
  );
}
