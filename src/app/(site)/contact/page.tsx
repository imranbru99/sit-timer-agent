import type { Metadata } from "next";
import { PageHead, Flash } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a message to the Sit Timer desk. Messages are stored on this install and are not emailed.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const params = await searchParams;
  const brand = await publicBrand();
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Contact"
        title="Write to the desk"
        lede="The form stores a message for the office. Sit Timer does not send email."
      />
      <Flash saved={params.saved} />
      <p>
        Install support address: {brand.supportEmail}. Publisher: Imran Ahmed, me@imrandev.bd, github.com/imranbru99.
      </p>
      <ContactForm />
    </main>
  );
}
