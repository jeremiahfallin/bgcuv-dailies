'use client';

import { championConnectionsGame } from '@/lib/championConnections';
import ConnectionsGame from './ConnectionsGame';

export default function LolConnectionsBoard() {
  return <ConnectionsGame config={championConnectionsGame} />;
}
