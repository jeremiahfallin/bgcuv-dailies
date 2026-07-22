import HigherLowerGame from '@/components/HigherLowerGame';
import { Header } from '@/components/Header';

export const metadata = {
  title: 'Higher/Lower Streak Match | bgcuv.bet',
  description: 'Test your gaming knowledge! Compare weights, heights, ranges, and stats for Pokémon and League of Legends champions.',
};

export default function HigherLowerPage() {
  return (
    <main>
      <Header />
      <HigherLowerGame />
    </main>
  );
}
