import { getBanners } from "@/lib/backend-banners";
import Benefits from "./_components/benefits";
import Hero from "./_components/hero";
import HowToWorks from "./_components/how-to-works";
import Packages from "./_components/packages";
import Product from "./_components/product";

export default async function HomePage() {
  // Admin slides set to "home" or "both"; none → Hero shows its built-in slides.
  const slides = await getBanners(8, "home");
  return (
    <main id="main-content" lang="bn" tabIndex={-1} className="scroll-mt-24 font-sans text-slate-900 focus:outline-none">
      <Hero slides={slides.map((slide) => ({
        id: slide._id,
        image: slide.image!,
        heading: slide.heading?.trim() ?? "",
        description: slide.description?.trim() ?? "",
      }))} />
      {/* Client: products right after the slider, benefits at the bottom. */}
      <Product />
      <HowToWorks />
      <Packages />
      <Benefits />
    </main>
  );
}
