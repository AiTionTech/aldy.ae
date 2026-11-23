import { cars, cheapestDay, fleetLine, makes, toCards } from "@/lib/cars";
import { formatAED } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import CarFilters from "@/components/CarFilters";
import { PageHeader } from "@/components/common";

export const metadata = pageMeta({
  title: `Rent a Car in Dubai – ${cars.length} Cars from ${formatAED(cheapestDay())}/day | Aldy Rent A Car`,
  description: `Browse all ${cars.length} rental cars in Dubai – sedans, family MPVs, Tesla, Mercedes-Benz and the Toyota Land Cruiser. Compare daily and monthly prices and book on WhatsApp.`,
  path: "/cars/",
});

export default function CarsPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Cars", path: "/cars/" }]}
        eyebrow="Our fleet"
        title="Rent a car in Dubai"
        intro={`${fleetLine()}. Pick a car, choose your dates and send your booking on WhatsApp.`}
      />
      <section className="container-x py-8">
        <CarFilters cars={cars.flatMap(toCards)} makes={makes()} />
      </section>
    </>
  );
}
