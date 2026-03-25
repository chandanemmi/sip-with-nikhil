import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import Calculator from "@/components/Calculator";
import Contact from "@/components/Contact";
import Products from "@/components/Products";

export default function Home() {
  return (
    <div className="page">
      <Navigation />
      <Hero />
      <Products />

      <section id="calculators">
        <Calculator />
      </section>
      <section id="contact">
        <Contact />
      </section>
    </div>
  );
}
