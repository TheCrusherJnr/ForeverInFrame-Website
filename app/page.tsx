import Testimonials from "./components/home/Testimonials";
import LandingNav from "./components/landing/LandingNav";
import LandingHero from "./components/landing/LandingHero";
import WhyUs from "./components/landing/WhyUs";
import FilmsStrip from "./components/landing/FilmsStrip";
import Offer from "./components/landing/Offer";
import LeadForm from "./components/landing/LeadForm";
import LandingFooter from "./components/landing/LandingFooter";

export default function Home() {
  return (
    <>
      <LandingNav />
      <LandingHero />
      <WhyUs />
      <FilmsStrip />
      <LeadForm />
      <Testimonials />
      <Offer />
      <LandingFooter />
    </>
  );
}
