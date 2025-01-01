import Hero from '@/components/Hero';
import SearchBar from '@/components/SearchBar';
import Vision from '@/components/Vision';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';
import HomePageProperties from '@/components/HomePageProperties';

export default function Home() {
  return (
    <main>
      <Hero />
      {/* <SearchBar /> */}
      <HomePageProperties />
      <Vision />
      <Features />
      <HowItWorks />
    </main>
  );
}