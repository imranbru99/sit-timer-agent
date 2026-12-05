import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Open a desk",
  description: "Create a Sit Timer member desk for your own sits.",
};

export default function RegisterPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Register"
        title="Open a member desk"
        lede="A new account can store its own sits. It cannot edit roles or delete people."
      />
      <RegisterForm />
      <p>
        Already have a desk? <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}
