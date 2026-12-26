type Status = "alive" | "suspect" | "dead";

export interface Member {
  id: string;
  addr: string;
  heartbeat: number;
  status: Status;
  lastChangeMs: number;
}

interface StateEntry {
  value: string;
  version: number;
  updatedBy: string;
}

type NodeState = Record<string, StateEntry>;

export class GossipNode {
  private members = new Map<string, Member>();

  constructor(
    private readonly selfId: string,
    private readonly selfAddr: string,
    private readonly fanout = 2,
    private readonly suspectMs = 5000,
    private readonly deadMs = 15000,
    private readonly send: (addr: string, payload: Member[]) => Promise<Member[] | void>
  ) {
    const now = Date.now();
    this.members.set(selfId, { id: selfId, addr: selfAddr, heartbeat: 0, status: "alive", lastChangeMs: now });
  }

  getMembers(): Member[] {
    return [...this.members.values()];
  }

  getAlivePeers(): Member[] {
    return this.getMembers().filter((m) => m.status === "alive");
  }

  seed(peers: Array<{ id: string; addr: string }>) {
    const now = Date.now();
    for (const p of peers) {
      if (p.id !== this.selfId && !this.members.has(p.id)) {
        this.members.set(p.id, { ...p, heartbeat: 0, status: "alive", lastChangeMs: now });
      }
    }
  }

  async tick() {
    const now = Date.now();
    const self = this.members.get(this.selfId)!;
    self.heartbeat += 1;
    self.status = "alive";
    self.lastChangeMs = now;

    this.updateLiveness(now);

    const targets = this.pickPeers(this.fanout);
    const snapshot = [...this.members.values()];

    await Promise.allSettled(
      targets.map(async (peer) => {
        const reply = await this.send(peer.addr, snapshot);
        if (Array.isArray(reply)) this.merge(reply);
      })
    );
  }

  onReceive(incoming: Member[]): Member[] {
    this.merge(incoming);
    return [...this.members.values()];
  }

  private merge(incoming: Member[]) {
    const now = Date.now();
    for (const remote of incoming) {
      if (remote.id === this.selfId) continue;
      const local = this.members.get(remote.id);
      if (!local || remote.heartbeat > local.heartbeat) {
        this.members.set(remote.id, {
          ...remote,
          status: remote.status === "dead" ? "dead" : "alive",
          lastChangeMs: now,
        });
      }
    }
  }

  private updateLiveness(now: number) {
    for (const [id, m] of this.members) {
      if (id === this.selfId || m.status === "dead") continue;
      const elapsed = now - m.lastChangeMs;
      if (elapsed > this.deadMs) m.status = "dead";
      else if (elapsed > this.suspectMs) m.status = "suspect";
    }
  }

  private pickPeers(k: number): Member[] {
    const pool = [...this.members.values()].filter((m) => m.id !== this.selfId && m.status !== "dead");
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, k);
  }
}


// import express from "express";

// function startNode(nodeId: string, port: number, seeds: string[] = []) {
//   const app = express();
//   app.use(express.json());

//   const self: Member = {
//     nodeId,
//     address: `http://localhost:${port}`,
//     generation: Date.now(), // Bumps automatically on restart
//     heartbeat: 0,
//     status: "alive",
//     lastSeenMs: Date.now(),
//   };

//   const gossip = new GossipNode(self);

//   // 1. Bootstrap with known seed peers so the node isn't isolated
//   for (const seedUrl of seeds) {
//     gossip.merge([
//       {
//         nodeId: `seed-${seedUrl}`, // Temporary ID until first reply overwrites it
//         address: seedUrl,
//         generation: 0,
//         heartbeat: 0,
//         status: "alive",
//         lastSeenMs: Date.now(),
//       },
//     ]);
//   }

//   // 2. Receive incoming state, merge it, and return local state (Push-Pull)
//   app.post("/gossip", (req, res) => {
//     gossip.merge(req.body.members);
//     res.json({ members: gossip.getMembers() }); // Add `getMembers() { return [...this.members.values()]; }`
//   });

//   // 3. Transport adapter passed into `tick`
//   const sendGossip = async (peer: Member, payload: Member[]) => {
//     try {
//       const res = await fetch(`${peer.address}/gossip`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ members: payload }),
//       });
//       if (!res.ok) return;
//       const data = await res.json();
//       return data.members as Member[];
//     } catch {
//       // Ignore network errors; `tick` will mark the peer suspect/dead if it persists
//     }
//   };

//   app.listen(port, () => {
//     console.log(`[${nodeId}] listening on ${port}`);
//     setInterval(() => gossip.tick(sendGossip), 1000);
//   });
// }

// startNode("node-1", 4001); // Seed node
// startNode("node-2", 4002, ["http://localhost:4001"]);
// startNode("node-3", 4003, ["http://localhost:4001"]);
