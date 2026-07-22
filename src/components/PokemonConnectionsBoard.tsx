'use client';

import { pokemonConnectionsGame } from '@/lib/pokemonConnections';
import ConnectionsGame from './ConnectionsGame';

export default function PokemonConnectionsBoard() {
  return <ConnectionsGame config={pokemonConnectionsGame} />;
}
