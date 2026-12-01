import { motion } from "framer-motion";
import HeroSearch from "../components/HeroSearch";
import CategoryCards from "../components/CategoryCards";
import FeaturedProperties from "../components/FeaturedProperties";
import {
  HowItWorks,
  WhyChooseUs,
  PopularLocations,
  FeaturedAgents,
  DiasporaSection,
  PostPropertyCTA,
  TestimonialsSection,
  NewsletterSection,
} from "../components/HomeSections";

function Home() {
  return (
    <>
      <section
        className="relative bg-brand bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(18,55,42,0.82), rgba(18,55,42,0.82)), url('https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1600&q=70')",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find a place to call home.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-white/85 sm:text-lg">
              Discover houses, stands and rental properties across Zimbabwe — all
              in one place.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-10"
          >
            <HeroSearch />
          </motion.div>
        </div>
      </section>

      <CategoryCards />
      <FeaturedProperties />
      <HowItWorks />
      <WhyChooseUs />
      <PopularLocations />
      <FeaturedAgents />
      <DiasporaSection />
      <PostPropertyCTA />
      <TestimonialsSection />
      <NewsletterSection />
    </>
  );
}

export default Home;
