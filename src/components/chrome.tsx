import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { ApplyTheme, ThemeToggle } from "./theme";
import { ConfirmLine, Disclaimer } from "./ui";

type RailUser = { name: string; theme: string; roleName: string };

function Item({ href, path, children }: { href: string; path: string; children: string }) {
  const home = href === "/desk" || href === "/admin" || href === "/me";
  const active = home ? path === href : path === href || path.startsWith(`${href}/`);
  return <Link className={active ? "nav-link active" : "nav-link"} href={href}>{children}</Link>;
}

export function SiteHeader({
  signedIn,
  desk,
  member,
  admin,
}: {
  signedIn: boolean;
  desk: boolean;
  member: boolean;
  admin: boolean;
}) {
  return (
    <header className="wrap topbar">
      <Link className="wordmark" href="/">
        <span className="mark">30</span>
        <span>{APP_NAME}<small>{APP_TAGLINE}</small></span>
      </Link>
      <nav>
        <Link href="/window">Window</Link>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/examples">Examples</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="/blog">Journal</Link>
        <Link href="/faq">FAQ</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <div className="cluster">
        <ThemeToggle />
        {desk ? <Link className="btn btn-primary" href="/desk">Open the desk</Link> : null}
        {member ? <Link className="btn btn-primary" href="/me">Your dates</Link> : null}
        {admin ? <Link className="btn btn-ghost" href="/admin">Office</Link> : null}
        {signedIn ? (
          <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
        ) : (
          <Link className="btn btn-primary" href="/login">Sign in</Link>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ clinic }: { clinic: { name: string; phone: string; address: string; hours: string } }) {
  return (
    <footer className="wrap footer">
      <div>
        <ConfirmLine />
        <Disclaimer />
        <p>{clinic.name} · {clinic.address} · {clinic.phone}</p>
        <p className="hint">{clinic.hours}</p>
      </div>
      <nav>
        <Link href="/about">About</Link>
        <Link href="/features">Features</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/disclaimer">Disclaimer</Link>
        <Link href="/accessibility">Accessibility</Link>
      </nav>
    </footer>
  );
}

export function DeskRail({ user, path }: { user: RailUser; path: string }) {
  return (
    <aside className="rail">
      <ApplyTheme theme={user.theme} />
      <Link className="wordmark" href="/desk">
        <span className="mark">30</span>
        <span>Date book<small>{user.roleName}</small></span>
      </Link>
      <p className="hint">{user.name}</p>
      <nav className="stack">
        <Item href="/desk" path={path}>Today</Item>
        <Item href="/desk/screenings" path={path}>Screenings</Item>
        <Item href="/desk/reminders" path={path}>Reminders</Item>
        <Item href="/desk/calendar" path={path}>Calendar</Item>
        <Item href="/desk/later" path={path}>Later</Item>
        <Item href="/desk/guide" path={path}>Guide</Item>
        <Item href="/desk/export" path={path}>CSV</Item>
        <Item href="/desk/notifications" path={path}>Notices</Item>
        <Item href="/desk/profile" path={path}>Profile</Item>
        <Item href="/admin" path={path}>Office</Item>
      </nav>
      <ConfirmLine />
      <div className="cluster">
        <ThemeToggle />
        <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
      </div>
    </aside>
  );
}

const ADMIN_LINKS: { href: string; label: string; perm: string }[] = [
  { href: "/admin", label: "Overview", perm: "admin.access" },
  { href: "/admin/screenings", label: "Screenings", perm: "admin.access" },
  { href: "/admin/reminders", label: "Reminders", perm: "admin.access" },
  { href: "/admin/users", label: "People", perm: "users.read" },
  { href: "/admin/roles", label: "Roles", perm: "roles.read" },
  { href: "/admin/permissions", label: "Permissions", perm: "roles.read" },
  { href: "/admin/audit", label: "Audit", perm: "audit.read" },
  { href: "/admin/jobs", label: "Jobs", perm: "jobs.run" },
  { href: "/admin/settings", label: "Settings", perm: "admin.access" },
  { href: "/admin/export", label: "CSV", perm: "csv.export" },
  { href: "/admin/blog", label: "Journal", perm: "content.write" },
  { href: "/admin/contacts", label: "Messages", perm: "content.write" },
  { href: "/admin/testimonials", label: "Quotes", perm: "content.write" },
  { href: "/admin/pricing", label: "Pricing", perm: "content.write" },
  { href: "/admin/media", label: "Media notes", perm: "content.write" },
  { href: "/admin/notifications", label: "Notices", perm: "admin.access" },
];

export function AdminRail({ user, path, perms }: { user: RailUser; path: string; perms: string[] }) {
  return (
    <aside className="rail">
      <ApplyTheme theme={user.theme} />
      <Link className="wordmark" href="/admin">
        <span className="mark">30</span>
        <span>Office<small>{user.roleName}</small></span>
      </Link>
      <p className="hint">{user.name}</p>
      <nav className="stack">
        {ADMIN_LINKS.filter((link) => perms.includes(link.perm)).map((link) => (
          <Item key={link.href} href={link.href} path={path}>{link.label}</Item>
        ))}
        <Item href="/desk" path={path}>Back to the desk</Item>
      </nav>
      <p className="hint">Staff cannot edit roles or delete users.</p>
      <div className="cluster">
        <ThemeToggle />
        <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
      </div>
    </aside>
  );
}

export function MemberRail({ user, path }: { user: RailUser; path: string }) {
  return (
    <aside className="rail">
      <ApplyTheme theme={user.theme} />
      <Link className="wordmark" href="/me">
        <span className="mark">30</span>
        <span>Your dates<small>{user.name}</small></span>
      </Link>
      <nav className="stack">
        <Item href="/me" path={path}>Screenings</Item>
        <Item href="/me/reminders" path={path}>Reminders</Item>
        <Item href="/me/notifications" path={path}>Notices</Item>
        <Item href="/me/profile" path={path}>Profile</Item>
        <Link className="nav-link" href="/disclaimer">Disclaimer</Link>
      </nav>
      <ConfirmLine />
      <div className="cluster">
        <ThemeToggle />
        <form action={logout}><button className="btn btn-ghost" type="submit">Sign out</button></form>
      </div>
    </aside>
  );
}
