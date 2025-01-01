import Hero from '@/components/Hero';
import SearchBar from '@/components/SearchBar';
import Properties from '@/components/Properties';

export default function Home() {
  return (
    <main className="pt-8">
      <SearchBar />
      <Properties />
    </main>
  );
}