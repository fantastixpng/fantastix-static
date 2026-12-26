import { createSocket, Socket } from 'node:dgram';
import { randomUUID } from 'node:crypto';
// import type { GossipMessage, Peer } from './types.js';

export interface Peer {
  id: string;
  host: string;
  port: number;
}

export interface GossipMessage {
  messageId: string;
  originId: string;
  content: string;
  ttl: number;
  version: number;
}

export class GossipNode {
  private socket: Socket;
  private seen = new Map<string, number>(); // messageId -> highest version seen
  private timer?: NodeJS.Timeout;

  constructor(
    public readonly id: string,
    private readonly port: number,
    private readonly peers: Peer[],
    private readonly fanOut = 2,
    private readonly gossipIntervalMs = 1500
  ) {
    this.socket = createSocket('udp4');
  }

  start(): void {
    this.socket.on('message', (raw) => {
      const msg = JSON.parse(raw.toString('utf8')) as GossipMessage;
      this.handleMessage(msg);
    });

    this.socket.bind(this.port, '127.0.0.1', () => {
      console.log(`[${this.id}] listening on 127.0.0.1:${this.port}`);
      this.timer = setInterval(() => this.antiEntropyTick(), this.gossipIntervalMs);
    });
  }

  broadcast(content: string, ttl = 4): void {
    const msg: GossipMessage = {
      messageId: randomUUID(),
      originId: this.id,
      content,
      ttl,
      version: 1,
    };
    this.seen.set(msg.messageId, msg.version);
    console.log(`[${this.id}] originated "${content}" (${msg.messageId.slice(0, 8)})`);
    this.forward(msg);
  }

  private handleMessage(msg: GossipMessage): void {
    const prevVersion = this.seen.get(msg.messageId) ?? 0;
    if (msg.version <= prevVersion) return;

    this.seen.set(msg.messageId, msg.version);
    console.log(
      `[${this.id}] got "${msg.content}" from ${msg.originId} (ttl=${msg.ttl})`
    );

    if (msg.ttl > 0) {
      this.forward({ ...msg, ttl: msg.ttl - 1 });
    }
  }

  private forward(msg: GossipMessage): void {
    const targets = this.pickRandomPeers(this.fanOut);
    const payload = Buffer.from(JSON.stringify(msg));

    for (const peer of targets) {
      this.socket.send(payload, peer.port, peer.host, (err) => {
        if (err) {
          console.error(`[${this.id}] send to ${peer.id} failed:`, err.message);
        }
      });
    }
  }

  private antiEntropyTick(): void {
    // In a real cluster, swap digests/state here so late-joining nodes catch up.
    if (this.seen.size === 0) return;
    const targets = this.pickRandomPeers(1);
    if (targets.length === 0) return;
  }

  private pickRandomPeers(count: number): Peer[] {
    const candidates = this.peers.filter((p) => p.id !== this.id);
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    return candidates.slice(0, count);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.socket.close();
  }
}

// import { GossipNode } from './GossipNode.js';
// import type { Peer } from './types.js';

const peers: Peer[] = [
  { id: 'node-1', host: '127.0.0.1', port: 4101 },
  { id: 'node-2', host: '127.0.0.1', port: 4102 },
  { id: 'node-3', host: '127.0.0.1', port: 4103 },
  { id: 'node-4', host: '127.0.0.1', port: 4104 },
  { id: 'node-5', host: '127.0.0.1', port: 4105 },
];

const nodes = peers.map((p) => new GossipNode(p.id, p.port, peers, 2));
nodes.forEach((n) => n.start());

setTimeout(() => {
  nodes[0].broadcast('cluster-epoch-42');
}, 500);

setTimeout(() => {
  nodes.forEach((n) => n.stop());
}, 4000);
