import type { Metadata } from "next";
import { connection } from "next/server";
import Script from "next/script";
import { BOUNDARY } from "@/lib/copy";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Sit Timer";
  const description = `Sit Timer keeps a planned sit on an exam-gray desk beside a round clock. A row stores planned minutes, minutes sat, worry before, and worry after. ${BOUNDARY}`;
  try {
    const brand = await publicBrand();
    company = brand.companyName;
  } catch {
    company = "Sit Timer";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · Exam-gray desk`, template: `%s · ${company}` },
    description,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description },
    twitter: { card: "summary", title: company, description },
    keywords: ["Sit Timer", "planned minutes", "minutes sat", "worry change", "round clock", "exam desk"],
  };
}

const themeBoot = `(function(){try{var k="sittimer-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        {children}
      </body>
    </html>
  );
}
