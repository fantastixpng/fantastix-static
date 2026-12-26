'use client';

import { RelationshipGraph, GraphNode, GraphEdge } from '@/libs/graph';
import { GossipNode, Member } from '@/libs/gossip-protocol';

export function GossipProtocolDemo() {
    async function handleSend(addr: string, payload: Member[]) {

    }

    const gossipProtocol = new GossipNode(
        "id-123",
        "addr-123",
        1,
        3,
        4,
        handleSend
    );
    gossipProtocol.onReceive(gossipProtocol.getMembers());

    async function handleTick() {
        // await gossipProtocol.tick()
        gossipProtocol.seed([
            {
                id: "id-123",
                addr: "addr-123"
            }
        ]);
    }

    return (
        <>
            <RelationshipGraph
                nodes={sampleNodes}
                edges={sampleEdges}
                onNodeClick={(node) => {
                    handleTick()
                    console.log('Selected:', node)
                }}
            />
        </>
    )
}

const sampleNodes: GraphNode[] = [
    { id: '1', label: 'Alice (Admin)', x: 200, y: 150, color: '#2563eb' },
    { id: '2', label: 'Project Alpha', x: 450, y: 150, color: '#10b981' },
    { id: '3', label: 'Bob (Engineer)', x: 325, y: 320, color: '#6366f1' },
];

const sampleEdges: GraphEdge[] = [
    { id: 'e1', source: '1', target: '2', label: 'OWNS' },
    { id: 'e2', source: '3', target: '2', label: 'CONTRIBUTES_TO' },
    { id: 'e3', source: '1', target: '3', label: 'MANAGES' },
];

import React, { useEffect, useRef, useState } from "react";

type Status = "alive" | "suspect" | "dead";

interface MemberState {
    nodeId: string;
    generation: number;
    heartbeat: number;
    status: Status;
    lastSeenMs: number;
}

interface SimNode {
    id: string;
    x: number;
    y: number;
    crashed: boolean;
    members: Map<string, MemberState>;
}

interface Packet {
    from: string;
    to: string;
    progress: number; // 0 -> 1
    payload: MemberState[];
}

export default function GossipVisualizer() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [nodeCount, setNodeCount] = useState(7);
    const [fanout, setFanout] = useState(2);
    const [running, setRunning] = useState(true);

    const nodesRef = useRef<SimNode[]>([]);
    const packetsRef = useRef<Packet[]>([]);

    // Initialize circular cluster topology
    useEffect(() => {
        const now = Date.now();
        const radius = 160;
        const cx = 250;
        const cy = 220;

        const initialNodes: SimNode[] = Array.from({ length: nodeCount }, (_, i) => {
            const angle = (i / nodeCount) * Math.PI * 2 - Math.PI / 2;
            const id = `N${i + 1}`;
            return {
                id,
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius,
                crashed: false,
                members: new Map(),
            };
        });

        // Seed every node with initial knowledge of the cluster
        for (const node of initialNodes) {
            for (const peer of initialNodes) {
                node.members.set(peer.id, {
                    nodeId: peer.id,
                    generation: 1,
                    heartbeat: 0,
                    status: "alive",
                    lastSeenMs: now,
                });
            }
        }

        nodesRef.current = initialNodes;
        packetsRef.current = [];
    }, [nodeCount]);

    // Gossip protocol tick (runs every 900ms)
    useEffect(() => {
        if (!running) return;

        const interval = setInterval(() => {
            const now = Date.now();
            const nodes = nodesRef.current;

            for (const node of nodes) {
                if (node.crashed) continue;

                // 1. Increment own heartbeat
                const self = node.members.get(node.id)!;
                self.heartbeat += 1;
                self.lastSeenMs = now;
                self.status = "alive";

                // 2. Evaluate peer timeouts (alive -> suspect -> dead)
                for (const [peerId, m] of node.members) {
                    if (peerId === node.id) continue;
                    const elapsed = now - m.lastSeenMs;
                    if (elapsed > 6000) m.status = "dead";
                    else if (elapsed > 3000) m.status = "suspect";
                }

                // 3. Pick `fanout` random peers and enqueue animated packets
                const candidates = nodes.filter((n) => n.id !== node.id);
                const shuffled = [...candidates].sort(() => Math.random() - 0.5);
                const targets = shuffled.slice(0, fanout);

                const snapshot = Array.from(node.members.values()).map((m) => ({ ...m }));
                for (const target of targets) {
                    packetsRef.current.push({
                        from: node.id,
                        to: target.id,
                        progress: 0,
                        payload: snapshot,
                    });
                }
            }
        }, 900);

        return () => clearInterval(interval);
    }, [fanout, running]);

    // Render loop (60fps canvas animation + packet delivery/merge)
    useEffect(() => {
        let frameId: number;

        const render = () => {
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext("2d");
            if (!canvas || !ctx) return;

            const now = Date.now();
            const nodes = nodesRef.current;
            const nodeMap = new Map(nodes.map((n) => [n.id, n]));

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw faint mesh edges
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();
                }
            }

            // Advance & draw in-flight gossip packets
            const remaining: Packet[] = [];
            for (const pkt of packetsRef.current) {
                pkt.progress += 0.035;
                const src = nodeMap.get(pkt.from);
                const dst = nodeMap.get(pkt.to);
                if (!src || !dst) continue;

                if (pkt.progress >= 1) {
                    // Deliver & merge state if destination is alive
                    if (!dst.crashed) {
                        for (const remote of pkt.payload) {
                            if (remote.nodeId === dst.id) continue;
                            const local = dst.members.get(remote.nodeId);
                            const isNewer =
                                !local ||
                                remote.generation > local.generation ||
                                (remote.generation === local.generation &&
                                    remote.heartbeat > local.heartbeat);

                            if (isNewer) {
                                dst.members.set(remote.nodeId, {
                                    ...remote,
                                    status: "alive",
                                    lastSeenMs: now,
                                });
                            }
                        }
                    }
                    continue;
                }

                const x = src.x + (dst.x - src.x) * pkt.progress;
                const y = src.y + (dst.y - src.y) * pkt.progress;

                ctx.fillStyle = "#3b82f6";
                ctx.beginPath();
                ctx.arc(x, y, 5, 0, Math.PI * 2);
                ctx.fill();

                remaining.push(pkt);
            }
            packetsRef.current = remaining;

            // Draw nodes
            for (const node of nodes) {
                const self = node.members.get(node.id);
                const statusColor = node.crashed
                    ? "#ef4444" // crashed / dead
                    : "#10b981"; // alive

                ctx.fillStyle = statusColor;
                ctx.beginPath();
                ctx.arc(node.x, node.y, 22, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 12px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(node.id, node.x, node.y - 4);

                ctx.font = "10px monospace";
                ctx.fillText(`hb:${self?.heartbeat ?? 0}`, node.x, node.y + 9);
            }

            frameId = requestAnimationFrame(render);
        };

        frameId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(frameId);
    }, []);

    // Toggle node crash/restart on click
    const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        for (const node of nodesRef.current) {
            const dist = Math.hypot(clickX - node.x, clickY - node.y);
            if (dist <= 22) {
                node.crashed = !node.crashed;
                if (!node.crashed) {
                    // Bump generation on restart
                    const self = node.members.get(node.id)!;
                    self.generation += 1;
                    self.lastSeenMs = Date.now();
                }
                break;
            }
        }
    };

    return (
        <div className='container' style={{ fontFamily: "sans-serif", maxWidth: 520, marginTop: 100 }}>
            <div style={{ display: "flex", gap: 12, marginBottom: 8, alignItems: "center" }}>
                <button onClick={() => setRunning((r) => !r)}>
                    {running ? "Pause" : "Resume"}
                </button>
                <label>
                    Nodes: {nodeCount}
                    <input
                        type="range"
                        min={3}
                        max={12}
                        value={nodeCount}
                        onChange={(e) => setNodeCount(Number(e.target.value))}
                    />
                </label>
                <label>
                    Fanout: {fanout}
                    <input
                        type="range"
                        min={1}
                        max={4}
                        value={fanout}
                        onChange={(e) => setFanout(Number(e.target.value))}
                    />
                </label>
            </div>
            <p style={{ fontSize: 13, color: "#475569" }}>
                Click any node to crash or restart it (bumps <code>generation</code>).
            </p>
            <canvas
                ref={canvasRef}
                width={500}
                height={440}
                onClick={handleCanvasClick}
                style={{ border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer" }}
            />
        </div>
    );
}

