import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to the Sit Timer desk." };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const next = safeNext(params.next || "/dashboard");
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Sign in" title="Open your desk" lede="Use the email and password for this install." />
      <LoginForm next={next} />
      <p>
        New here? <Link href="/register">Open a desk</Link>
      </p>
    </main>
  );
}
