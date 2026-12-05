import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "Sign in" };

const ACCOUNTS = [
  ["Administrator", "admin@duedate.test", "Admin12345!"],
  ["Staff", "staff@duedate.test", "Staff12345!"],
  ["Chart holder", "user@duedate.test", "User12345!"],
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const next = one(query.next);
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Sign in" title="Open the date book." lede="Use a seeded login, or the email you registered. Sessions stay in an httpOnly cookie." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <LoginForm next={next} />
      <section className="card" style={{ marginTop: "1rem" }}>
        <h2>Seeded logins</h2>
        <ul>
          {ACCOUNTS.map(([role, email, password]) => (
            <li key={email}><strong>{role}</strong> · {email} · {password}</li>
          ))}
        </ul>
        <p className="hint">Staff cannot edit roles or delete users. The chart holder sees only linked dates.</p>
      </section>
      <p>Need a holder login? <Link href="/register">Register</Link></p>
      <Disclaimer />
    </article>
  );
}
