import { useRef, useState, useEffect } from 'react';
import { EmailNode, CampaignData } from '../App';
import { Mail, Diamond, Circle, MoreVertical, Layers, LayoutGrid, Trophy } from 'lucide-react';

interface CampaignCanvasProps {
  campaignData: CampaignData;
  onNodeClick: (node: EmailNode) => void;
  selectedNodeId?: string;
  onNodeMove?: (nodeId: string, position: { x: number; y: number }) => void;
  onNodesMove?: (nodeUpdates: Record<string, { x: number; y: number }>) => void;
}

export function CampaignCanvas({
  campaignData,
  onNodeClick,
  selectedNodeId,
  onNodeMove,
  onNodesMove,
}: CampaignCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.85);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  
  // Canvas interaction states
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  
  // Selection states
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionRect, setSelectionRect] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);

  // Dragging states
  const [isDraggingNodes, setIsDraggingNodes] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [nodeStartPositions, setNodeStartPositions] = useState<Record<string, { x: number; y: number }>>({});
  
  // Local positions for smooth dragging
  const [localNodePositions, setLocalNodePositions] = useState<Record<string, { x: number; y: number }>>({});

  // Z-Index management for stacking/shuffling
  const [zIndices, setZIndices] = useState<Record<string, number>>({});

  // Ref to distinguish click vs drag
  const hasDraggedRef = useRef(false);

  // Sync external selection
  useEffect(() => {
    if (selectedNodeId) {
      setSelectedIds((prev) => {
        if (prev.has(selectedNodeId) && prev.size > 0) return prev;
        return new Set([selectedNodeId]);
      });
    }
  }, [selectedNodeId]);

  // Initialize local positions when data changes (if not dragging)
  useEffect(() => {
    if (!isDraggingNodes) {
      const positions: Record<string, { x: number; y: number }> = {};
      campaignData.nodes.forEach(node => {
        positions[node.id] = node.position;
      });
      setLocalNodePositions(positions);
    }
  }, [campaignData.nodes, isDraggingNodes]);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY * -0.001;
      const newScale = Math.min(Math.max(0.3, scale + delta), 2);
      setScale(newScale);
    } else {
      if (!e.ctrlKey && !e.metaKey) {
         setPan((prev) => ({
           x: prev.x - e.deltaX,
           y: prev.y - e.deltaY,
         }));
      }
    }
  };

  const getCanvasCoordinates = (clientX: number, clientY: number) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    return {
      x: (clientX - pan.x) / scale,
      y: (clientY - pan.y) / scale,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 1) return;

    if (e.shiftKey && e.button === 0) {
      const coords = getCanvasCoordinates(e.clientX, e.clientY);
      setSelectionRect({
        startX: coords.x,
        startY: coords.y,
        currentX: coords.x,
        currentY: coords.y,
      });
    } else {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      
      if (!e.shiftKey && !e.ctrlKey) {
        setSelectedIds(new Set());
        if (selectedNodeId) onNodeClick({ id: '', type: 'action', label: '', position: {x:0,y:0}, connections: [] } as any);
      }
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation(); 
    if (e.button !== 0) return;

    const isShift = e.shiftKey;
    let newSelection = new Set(selectedIds);

    if (isShift) {
      if (!newSelection.has(nodeId)) {
        newSelection.add(nodeId);
      }
    } else {
      if (!newSelection.has(nodeId)) {
        newSelection = new Set([nodeId]);
      }
    }

    setSelectedIds(newSelection);
    
    setIsDraggingNodes(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    hasDraggedRef.current = false;

    const positions: Record<string, { x: number; y: number }> = {};
    campaignData.nodes.forEach(node => {
      if (newSelection.has(node.id)) {
        positions[node.id] = { ...localNodePositions[node.id] || node.position };
      }
    });
    setNodeStartPositions(positions);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingNodes) {
      e.preventDefault();
      const dx = (e.clientX - dragStart.x) / scale;
      const dy = (e.clientY - dragStart.y) / scale;

      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        hasDraggedRef.current = true;
      }

      const updates: Record<string, { x: number; y: number }> = {};
      let hasUpdates = false;

      selectedIds.forEach(id => {
        if (nodeStartPositions[id]) {
          updates[id] = {
            x: nodeStartPositions[id].x + dx,
            y: nodeStartPositions[id].y + dy,
          };
          hasUpdates = true;
        }
      });

      if (hasUpdates) {
        setLocalNodePositions(prev => ({ ...prev, ...updates }));
      }
    } else if (selectionRect) {
      e.preventDefault();
      const coords = getCanvasCoordinates(e.clientX, e.clientY);
      setSelectionRect(prev => prev ? { ...prev, currentX: coords.x, currentY: coords.y } : null);
      
      const minX = Math.min(selectionRect.startX, coords.x);
      const maxX = Math.max(selectionRect.startX, coords.x);
      const minY = Math.min(selectionRect.startY, coords.y);
      const maxY = Math.max(selectionRect.startY, coords.y);

      const newSelection = new Set(selectedIds); 
      
      campaignData.nodes.forEach(node => {
        const pos = localNodePositions[node.id] || node.position;
        const nodeL = pos.x - 90; // Width/2 approx
        const nodeR = pos.x + 90;
        const nodeT = pos.y;
        const nodeB = pos.y + 100; 
        
        const intersects = !(nodeL > maxX || nodeR < minX || nodeT > maxY || nodeB < minY);
        if (intersects) newSelection.add(node.id);
      });
      
      setSelectedIds(newSelection);
      
    } else if (isPanning) {
      e.preventDefault();
      setPan({
        x: e.clientX - startPan.x,
        y: e.clientY - startPan.y,
      });
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDraggingNodes) {
        if (onNodesMove && hasDraggedRef.current) {
            const updates: Record<string, { x: number; y: number }> = {};
            selectedIds.forEach(id => {
                if (localNodePositions[id]) {
                    updates[id] = localNodePositions[id];
                }
            });
            if (Object.keys(updates).length > 0) {
                onNodesMove(updates);
            }
        }
      setIsDraggingNodes(false);
      setNodeStartPositions({});
    }
    if (selectionRect) setSelectionRect(null);
    setIsPanning(false);
  };

  const handleNodeClickWrapper = (e: React.MouseEvent, node: EmailNode) => {
    e.stopPropagation();
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }
    if (e.shiftKey) return;

    setSelectedIds(new Set([node.id]));
    onNodeClick(node);
  };

  // --- Advanced Auto Layout Logic (Sugiyama-inspired Layering) ---

  const handleAutoLayout = () => {
    const nodes = campaignData.nodes;
    const idToNode = new Map(nodes.map(n => [n.id, n]));
    const parentMap = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    // Initialize maps
    nodes.forEach(n => {
        parentMap.set(n.id, []);
        inDegree.set(n.id, 0);
    });

    // Build Graph
    nodes.forEach(node => {
        node.connections.forEach(connId => {
            if (!idToNode.has(connId)) return;
            parentMap.get(connId)?.push(node.id);
            inDegree.set(connId, (inDegree.get(connId) || 0) + 1);
        });
    });

    // 1. Assign Ranks (Longest Path from Roots)
    const ranks = new Map<string, number>();
    const queue: string[] = [];

    // Find roots
    nodes.forEach(n => {
        if ((inDegree.get(n.id) || 0) === 0) {
            queue.push(n.id);
            ranks.set(n.id, 0);
        }
    });
    
    // Fallback if cyclic or no roots: pick first
    if (queue.length === 0 && nodes.length > 0) {
        const first = nodes[0];
        queue.push(first.id);
        ranks.set(first.id, 0);
    }

    // Process queue for ranking
    // We need to handle cycles safely (limit iterations)
    let processed = 0;
    const maxIterations = nodes.length * 2;

    while (queue.length > 0 && processed < maxIterations) {
        const currId = queue.shift()!;
        const currRank = ranks.get(currId)!;
        const node = idToNode.get(currId);
        
        if (node) {
            node.connections.forEach(childId => {
                // Longest path: child rank is at least current + 1
                const existingRank = ranks.get(childId) || -1;
                if (currRank + 1 > existingRank) {
                    ranks.set(childId, currRank + 1);
                    queue.push(childId);
                }
            });
        }
        processed++;
    }

    // Group by Rank
    const layers: string[][] = [];
    nodes.forEach(n => {
        const r = ranks.get(n.id) ?? 0;
        if (!layers[r]) layers[r] = [];
        layers[r].push(n.id);
    });

    // 2. Assign Positions
    const updates: Record<string, { x: number; y: number }> = {};
    const NODE_WIDTH = 180;
    const MIN_GAP = 40;
    const ROW_HEIGHT = 250;
    const CANVAS_CENTER_X = 500;

    layers.forEach((layerNodes, levelIndex) => {
        if (!layerNodes) return;

        // Sort nodes in layer based on average parent X position (Barycenter heuristic)
        if (levelIndex > 0) {
            layerNodes.sort((a, b) => {
                const getAvgParentX = (id: string) => {
                    const parents = parentMap.get(id) || [];
                    if (parents.length === 0) return 0;
                    const sum = parents.reduce((acc, pid) => {
                        // Use the NEW calculated position of parent if available
                        return acc + (updates[pid]?.x ?? idToNode.get(pid)?.position.x ?? 0);
                    }, 0);
                    return sum / parents.length;
                };
                return getAvgParentX(a) - getAvgParentX(b);
            });
        }

        // Initial Placement & Collision Resolution
        // Place tightly packed first, centered around calculated barycenter? 
        // Simpler: Just center the whole group for now, but respecting order.
        
        const totalWidth = layerNodes.length * NODE_WIDTH + (layerNodes.length - 1) * MIN_GAP;
        let startX = CANVAS_CENTER_X - (totalWidth / 2);
        
        // Improve barycenter placement:
        // If a node has parents, try to place it near avg parent X.
        // Then run a sweep to fix overlaps.
        
        let tentativePositions = layerNodes.map(id => {
            const parents = parentMap.get(id) || [];
             if (parents.length > 0) {
                const sum = parents.reduce((acc, pid) => acc + (updates[pid]?.x ?? 0), 0);
                return { id, x: sum / parents.length };
             }
             return { id, x: startX + (layerNodes.indexOf(id) * (NODE_WIDTH + MIN_GAP)) }; // Fallback
        });
        
        // If level 0, just center.
        if (levelIndex === 0) {
             tentativePositions = layerNodes.map((id, idx) => ({
                 id, x: startX + idx * (NODE_WIDTH + MIN_GAP) + 90 // +90 center offset
             }));
        } else {
            // Sort by desired X
            tentativePositions.sort((a, b) => a.x - b.x);
            
            // Left-to-right sweep to prevent overlap
            for (let i = 0; i < tentativePositions.length - 1; i++) {
                const curr = tentativePositions[i];
                const next = tentativePositions[i + 1];
                if (next.x < curr.x + NODE_WIDTH + MIN_GAP) {
                    next.x = curr.x + NODE_WIDTH + MIN_GAP;
                }
            }
            // Center the whole group again to avoid drifting right
            const minX = tentativePositions[0].x;
            const maxX = tentativePositions[tentativePositions.length - 1].x;
            const groupWidth = maxX - minX;
            const centerOffset = CANVAS_CENTER_X - (minX + groupWidth / 2);
            
            tentativePositions.forEach(p => p.x += centerOffset);
        }

        // Commit positions
        tentativePositions.forEach(p => {
            updates[p.id] = {
                x: p.x,
                y: 100 + levelIndex * ROW_HEIGHT
            };
        });
    });

    if (onNodesMove) {
      onNodesMove(updates);
      setLocalNodePositions(updates);
    }
  };

  const handleShuffle = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const currentMin = Math.min(...Object.values(zIndices), 0);
    setZIndices(prev => ({
      ...prev,
      [nodeId]: currentMin - 1
    }));
  };

  const isOverlapping = (nodeId: string) => {
    const nodePos = localNodePositions[nodeId] || campaignData.nodes.find(n => n.id === nodeId)?.position;
    if (!nodePos) return false;
    const w = 180; const h = 100; 
    const l1 = nodePos.x - 90; const r1 = nodePos.x + 90; const t1 = nodePos.y; const b1 = nodePos.y + h;
    return campaignData.nodes.some(other => {
      if (other.id === nodeId) return false;
      const otherPos = localNodePositions[other.id] || other.position;
      const l2 = otherPos.x - 90; const r2 = otherPos.x + 90; const t2 = otherPos.y; const b2 = otherPos.y + h;
      return !(r1 < l2 || l1 > r2 || b1 < t2 || t1 > b2);
    });
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="size-3.5" />;
      case 'decision': return <Diamond className="size-3.5" />;
      case 'action': return <Circle className="size-3.5" />;
      default: return null;
    }
  };

  const getNodeStyles = (type: string, isSelected: boolean, hasWinner: boolean) => {
    const base = "bg-slate-900 border-slate-800 text-slate-200";
    const selected = "ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-950 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.3)]";
    
    if (hasWinner) {
        return `bg-slate-900 border-l-4 border-l-amber-500 ${isSelected ? selected : 'border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)]'}`;
    }

    switch (type) {
      case 'email': return `bg-slate-900 border-l-4 border-l-blue-500 ${isSelected ? selected : 'border-slate-700 hover:border-slate-600'}`;
      case 'decision': return `bg-slate-900 border-l-4 border-l-amber-500 ${isSelected ? selected : 'border-slate-700 hover:border-slate-600'}`;
      case 'action': return `bg-slate-900 border-l-4 border-l-green-500 ${isSelected ? selected : 'border-slate-700 hover:border-slate-600'}`;
      default: return base;
    }
  };

  const drawConnection = (from: EmailNode, toId: string) => {
    const toNode = campaignData.nodes.find((n) => n.id === toId);
    if (!toNode) return null;

    const startPos = localNodePositions[from.id] || from.position;
    const endPos = localNodePositions[toId] || toNode.position;

    const fromX = startPos.x;
    const fromY = startPos.y + 40; 
    const toX = endPos.x;
    const toY = endPos.y;

    let path = '';
    const midY = (fromY + toY) / 2;

    if (toX < fromX && toY > fromY + 50) {
        path = `M ${fromX} ${fromY} L ${fromX} ${midY} L ${toX} ${midY} L ${toX} ${toY}`;
    } else {
        path = `M ${fromX} ${fromY} L ${fromX} ${midY} L ${toX} ${midY} L ${toX} ${toY}`;
    }

    const isActive = selectedIds.has(from.id) || selectedIds.has(toId);

    return (
      <g key={`${from.id}-${toId}`}>
        <path
          d={path}
          stroke={isActive ? "#3b82f6" : "#334155"}
          strokeWidth={isActive ? "2" : "1.5"}
          fill="none"
          markerEnd={isActive ? "url(#arrowhead-active)" : "url(#arrowhead)"}
          className="transition-all duration-300"
        />
      </g>
    );
  };

  const renderGrid = () => (
    <defs>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
      </pattern>
      <pattern id="grid-large" width="200" height="200" patternUnits="userSpaceOnUse">
        <rect width="200" height="200" fill="url(#grid)" />
        <path d="M 200 0 L 0 0 0 200" fill="none" stroke="#334155" strokeWidth="1" />
      </pattern>
      <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
        <polygon points="0 0, 10 3, 0 6" fill="#334155" />
      </marker>
      <marker id="arrowhead-active" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
        <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
      </marker>
    </defs>
  );

  return (
    <div
      ref={canvasRef}
      className="relative w-full h-full bg-[rgba(61,49,22,0.82)] overflow-hidden cursor-grab active:cursor-grabbing select-none"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)',
          backgroundSize: `${40 * scale}px ${40 * scale}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`,
        }}
      />

      <div className="absolute top-4 right-4 flex flex-col gap-2 items-end z-10">
        <button 
            onClick={handleAutoLayout}
            className="bg-slate-900/90 border border-slate-800 rounded-sm px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white shadow-lg backdrop-blur-md flex items-center gap-2 text-xs font-medium transition-colors"
            title="Auto Layout (Tree)"
        >
            <LayoutGrid className="size-4" />
            <span>Auto Layout</span>
        </button>

        <div className="bg-slate-900/90 border border-slate-800 rounded-sm px-3 py-2 shadow-lg flex items-center gap-2 text-sm backdrop-blur-md">
            <button onClick={() => setScale(Math.min(scale + 0.1, 2))} className="px-2 py-1 hover:bg-slate-800 rounded-sm text-slate-300 text-lg font-bold">+</button>
            <span className="text-[rgb(9,91,71)] font-[Architects_Daughter] w-12 text-center text-[13px] font-bold italic">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(Math.max(scale - 0.1, 0.3))} className="px-2 py-1 hover:bg-slate-800 rounded-sm text-slate-300 text-lg font-bold">-</button>
        </div>
      </div>

      <div
        className="absolute top-0 left-0"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: '0 0',
        }}
      >
        <svg width="8000" height="8000" className="absolute top-[-2000px] left-[-2000px] pointer-events-none overflow-visible" viewBox="-2000 -2000 8000 8000">
          {renderGrid()}
          {campaignData.nodes.map((node) =>
            node.connections.map((connId) => drawConnection(node, connId))
          )}
          
          {selectionRect && (
            <rect
              x={Math.min(selectionRect.startX, selectionRect.currentX)}
              y={Math.min(selectionRect.startY, selectionRect.currentY)}
              width={Math.abs(selectionRect.currentX - selectionRect.startX)}
              height={Math.abs(selectionRect.currentY - selectionRect.startY)}
              fill="rgba(59, 130, 246, 0.1)"
              stroke="#3b82f6"
              strokeWidth="1"
              strokeDasharray="4 2"
            />
          )}
        </svg>

        {campaignData.nodes.map((node) => {
            const isSelected = selectedIds.has(node.id);
            const pos = localNodePositions[node.id] || node.position;
            const overlapping = isOverlapping(node.id);
            const winner = node.variations?.find(v => v.status === 'winner');
            
            return (
              <div
                key={node.id}
                className={`absolute cursor-pointer transition-shadow duration-200 group`}
                style={{
                  left: pos.x - 90,
                  top: pos.y,
                  width: '180px',
                  zIndex: zIndices[node.id] || 0,
                }}
                onClick={(e) => handleNodeClickWrapper(e, node)}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
              >
                <div className={`relative rounded-sm shadow-lg backdrop-blur-sm ${getNodeStyles(node.type, isSelected, !!winner)}`}>
                  <div className="px-3 py-2 flex items-center gap-2 border-b border-slate-800/50 relative">
                    <div className={`p-1 rounded-sm ${
                        winner ? 'bg-amber-500/20 text-amber-400' :
                        node.type === 'email' ? 'bg-blue-500/20 text-blue-400' :
                        node.type === 'decision' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-green-500/20 text-green-400'
                    }`}>
                        {winner ? <Trophy className="size-3.5" /> : getNodeIcon(node.type)}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {node.type}
                    </span>
                    
                    {overlapping && (
                        <button 
                            onClick={(e) => handleShuffle(e, node.id)}
                            className="absolute right-8 p-1 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
                            title="Shuffle (Send to Back)"
                        >
                            <Layers className="size-3" />
                        </button>
                    )}

                    <MoreVertical className="size-3 text-slate-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  
                  <div className="p-3">
                    <div className="text-sm font-medium text-slate-200 leading-tight mb-1">
                        {node.label}
                    </div>
                    
                    {winner && (
                        <div className="mt-2 flex items-center gap-1.5 px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded text-[10px] text-amber-400">
                            <span className="font-medium truncate">{winner.subject || winner.name}</span>
                        </div>
                    )}

                    {!winner && node.variations && node.variations.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-800 text-slate-400 border border-slate-700">
                          {node.variations.length} Var
                        </span>
                        {node.variations[0].analytics && (
                           <span className="text-[10px] text-green-400">
                              {((node.variations[0].analytics.replied / node.variations[0].analytics.sent) * 100).toFixed(1)}% RR
                           </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-2 border-slate-700 hover:border-blue-500" />
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-2 border-slate-700 group-hover:bg-blue-500 transition-colors" />
                </div>
              </div>
            );
        })}
      </div>
    </div>
  );
}