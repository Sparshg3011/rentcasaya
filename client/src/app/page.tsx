import Hero from '@/components/Hero';
import SearchBar from '@/components/SearchBar';
import Vision from '@/components/Vision';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';

export default function Home() {
  return (
    <main className="pt-[72px]">
      <Hero />
      {/* <SearchBar /> */}
      <Vision />
      <Features />
      <HowItWorks />
    </main>
  );
}