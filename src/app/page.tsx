import CatalogShowcase from "@/components/CatalogShowcase";
import { loadAllEvents } from "@/lib/event-source";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await loadAllEvents();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Undangan Digital Acara Kampus",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "All",
    inLanguage: "id-ID",
    description:
      "Web app undangan digital untuk wisuda, seminar proposal, seminar hasil, dan sidang akhir lengkap dengan nama tamu personal WhatsApp, RSVP, ucapan, dan dashboard tamu.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CatalogShowcase events={events} />
    </>
  );
}
