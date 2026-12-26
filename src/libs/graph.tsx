import React, { useEffect, useRef, useState } from 'react';

export interface GraphNode {
    id: string;
    label: string;
    group?: string;
    x: number;
    y: number;
    radius?: number;
    color?: string;
}

export interface GraphEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
}

interface RelationshipGraphProps {
    nodes: GraphNode[];
    edges: GraphEdge[];
    onNodeClick?: (node: GraphNode) => void;
}

export const RelationshipGraph: React.FC<RelationshipGraphProps> = ({
    nodes: initialNodes,
    edges,
    onNodeClick,
}) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

    // Mutable state stored in refs for 60fps Canvas rendering without React re-renders
    const nodesRef = useRef<GraphNode[]>(initialNodes.map((n) => ({ ...n })));
    const transformRef = useRef({ x: 0, y: 0, k: 1 });
    const dragStateRef = useRef<{
        isDraggingCanvas: boolean;
        draggedNode: GraphNode | null;
        hoveredNode: GraphNode | null;
        lastMouseX: number;
        lastMouseY: number;
    }>({
        isDraggingCanvas: false,
        draggedNode: null,
        hoveredNode: null,
        lastMouseX: 0,
        lastMouseY: 0,
    });

    useEffect(() => {
        nodesRef.current = initialNodes.map((n) => ({ ...n }));
    }, [initialNodes]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;

        // Handle High-DPI screens & resizing
        const resizeCanvas = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            const dpr = window.devicePixelRatio || 1;
            const rect = parent.getBoundingClientRect();
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Convert screen pointer coordinates to graph world coordinates
        const screenToWorld = (clientX: number, clientY: number) => {
            const rect = canvas.getBoundingClientRect();
            const { x, y, k } = transformRef.current;
            return {
                x: (clientX - rect.left - x) / k,
                y: (clientY - rect.top - y) / k,
            };
        };

        // Hit detection for circular nodes
        const findNodeAt = (worldX: number, worldY: number): GraphNode | null => {
            // Iterate in reverse so top-rendered nodes are picked first
            for (let i = nodesRef.current.length - 1; i >= 0; i--) {
                const node = nodesRef.current[i];
                const r = node.radius || 24;
                const dx = worldX - node.x;
                const dy = worldY - node.y;
                if (dx * dx + dy * dy <= r * r) {
                    return node;
                }
            }
            return null;
        };

        // --- Pointer Event Handlers ---
        const handleMouseDown = (e: MouseEvent) => {
            const worldPos = screenToWorld(e.clientX, e.clientY);
            const hitNode = findNodeAt(worldPos.x, worldPos.y);

            dragStateRef.current.lastMouseX = e.clientX;
            dragStateRef.current.lastMouseY = e.clientY;

            if (hitNode) {
                dragStateRef.current.draggedNode = hitNode;
                setSelectedNodeId(hitNode.id);
                onNodeClick?.(hitNode);
            } else {
                dragStateRef.current.isDraggingCanvas = true;
                setSelectedNodeId(null);
            }
        };

        const handleMouseMove = (e: MouseEvent) => {
            const { isDraggingCanvas, draggedNode, lastMouseX, lastMouseY } =
                dragStateRef.current;
            const dx = e.clientX - lastMouseX;
            const dy = e.clientY - lastMouseY;

            dragStateRef.current.lastMouseX = e.clientX;
            dragStateRef.current.lastMouseY = e.clientY;

            if (draggedNode) {
                draggedNode.x += dx / transformRef.current.k;
                draggedNode.y += dy / transformRef.current.k;
            } else if (isDraggingCanvas) {
                transformRef.current.x += dx;
                transformRef.current.y += dy;
            } else {
                const worldPos = screenToWorld(e.clientX, e.clientY);
                const hovered = findNodeAt(worldPos.x, worldPos.y);
                dragStateRef.current.hoveredNode = hovered;
                canvas.style.cursor = hovered ? 'pointer' : 'grab';
            }
        };

        const handleMouseUp = () => {
            dragStateRef.current.draggedNode = null;
            dragStateRef.current.isDraggingCanvas = false;
        };

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            const zoomIntensity = 0.001;
            const newScale = Math.min(
                Math.max(0.2, transformRef.current.k - e.deltaY * zoomIntensity),
                4
            );
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            // Zoom toward cursor
            transformRef.current.x =
                mouseX - ((mouseX - transformRef.current.x) / transformRef.current.k) * newScale;
            transformRef.current.y =
                mouseY - ((mouseY - transformRef.current.y) / transformRef.current.k) * newScale;
            transformRef.current.k = newScale;
        };

        canvas.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('wheel', handleWheel, { passive: false });

        // --- Render Loop ---
        const render = () => {
            const dpr = window.devicePixelRatio || 1;
            const width = canvas.width / dpr;
            const height = canvas.height / dpr;

            ctx.clearRect(0, 0, width, height);
            ctx.save();

            // Apply Pan & Zoom
            const { x, y, k } = transformRef.current;
            ctx.translate(x, y);
            ctx.scale(k, k);

            const nodeMap = new Map(nodesRef.current.map((n) => [n.id, n]));

            // 1. Draw Edges & Relationship Labels
            edges.forEach((edge) => {
                const source = nodeMap.get(edge.source);
                const target = nodeMap.get(edge.target);
                if (!source || !target) return;

                const targetRadius = target.radius || 24;
                const angle = Math.atan2(target.y - source.y, target.x - source.x);

                // Stop line at the edge of the target circle
                const endX = target.x - Math.cos(angle) * (targetRadius + 4);
                const endY = target.y - Math.sin(angle) * (targetRadius + 4);

                ctx.beginPath();
                ctx.moveTo(source.x, source.y);
                ctx.lineTo(endX, endY);
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 1.5;
                ctx.stroke();

                // Draw Arrowhead
                const arrowLength = 8;
                ctx.beginPath();
                ctx.moveTo(endX, endY);
                ctx.lineTo(
                    endX - arrowLength * Math.cos(angle - Math.PI / 6),
                    endY - arrowLength * Math.sin(angle - Math.PI / 6)
                );
                ctx.lineTo(
                    endX - arrowLength * Math.cos(angle + Math.PI / 6),
                    endY - arrowLength * Math.sin(angle + Math.PI / 6)
                );
                ctx.closePath();
                ctx.fillStyle = '#94a3b8';
                ctx.fill();

                // Draw Edge Label
                if (edge.label) {
                    const midX = (source.x + target.x) / 2;
                    const midY = (source.y + target.y) / 2;
                    ctx.font = '11px sans-serif';
                    const textWidth = ctx.measureText(edge.label).width;

                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(midX - textWidth / 2 - 4, midY - 8, textWidth + 8, 16);

                    ctx.fillStyle = '#475569';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(edge.label, midX, midY);
                }
            });

            // 2. Draw Nodes
            nodesRef.current.forEach((node) => {
                const radius = node.radius || 24;
                const isHovered = dragStateRef.current.hoveredNode?.id === node.id;
                const isSelected = selectedNodeId === node.id;

                ctx.beginPath();
                ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
                ctx.fillStyle = node.color || '#3b82f6';
                ctx.fill();

                if (isSelected || isHovered) {
                    ctx.lineWidth = 3;
                    ctx.strokeStyle = isSelected ? '#1d4ed8' : '#93c5fd';
                    ctx.stroke();
                }

                // Node Label
                ctx.fillStyle = '#1e293b';
                ctx.font = '600 12px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillText(node.label, node.x, node.y + radius + 6);
            });

            ctx.restore();
            animationFrameId = requestAnimationFrame(render);
        };

        animationFrameId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
            canvas.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('wheel', handleWheel);
        };
    }, [edges, selectedNodeId, onNodeClick]);

    return (
        <div style={{ width: '100%', height: '600px', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
            <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
        </div>
    );
};
