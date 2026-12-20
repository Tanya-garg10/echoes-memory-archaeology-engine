import { useEffect, useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FileText, Network, X } from 'lucide-react';
import type { AnalysisResult, GraphNodeData, GraphNodeKind } from '../types';

interface ConnectionMapViewProps {
  analysis: AnalysisResult | null;
  onOpenDocument: (docName: string) => void;
  onGoToVault: () => void;
  heading?: string;
}

const KIND_STYLE: Record<
  GraphNodeKind,
  { label: string; border: string; bg: string; text: string; miniColor: string }
> = {
  document: {
    label: 'Document',
    border: 'border-cyan-400/35',
    bg: 'bg-[#0f1820]',
    text: 'text-cyan-300',
    miniColor: '#22d3ee',
  },
  person: {
    label: 'Person',
    border: 'border-violet-400/40',
    bg: 'bg-[#161224]',
    text: 'text-violet-300',
    miniColor: '#a78bfa',
  },
  event: {
    label: 'Event',
    border: 'border-amber-400/40',
    bg: 'bg-[#1d1810]',
    text: 'text-amber-300',
    miniColor: '#fbbf24',
  },
  decision: {
    label: 'Decision',
    border: 'border-rose-400/40',
    bg: 'bg-[#1f1218]',
    text: 'text-rose-300',
    miniColor: '#fb7185',
  },
  milestone: {
    label: 'Milestone',
    border: 'border-emerald-400/40',
    bg: 'bg-[#101c16]',
    text: 'text-emerald-300',
    miniColor: '#34d399',
  },
};

type EchoesFlowNodeData = {
  record: GraphNodeData;
  isSelected: boolean;
};

function EchoesNode({ data }: NodeProps<Node<EchoesFlowNodeData>>) {
  const { record, isSelected } = data;
  const style = KIND_STYLE[record.kind] || KIND_STYLE.event;
  return (
    <div
      className={`w-[210px] rounded-xl border px-3.5 py-3 shadow-xl transition-colors ${style.bg} ${
        isSelected ? 'border-cyan-300 ring-2 ring-cyan-400/30' : style.border
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-none !bg-white/30"
      />
      <p className={`text-[10.5px] font-medium ${style.text}`}>{style.label}</p>
      <p className="mt-1 line-clamp-2 font-display text-[13px] font-semibold leading-snug text-white">
        {record.label}
      </p>
      {record.dateDisplay && (
        <p className="mt-1.5 font-mono text-[10.5px] tabular-nums text-[#8c8ca6]">
          {record.dateDisplay}
        </p>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-none !bg-white/30"
      />
    </div>
  );
}

const NODE_TYPES = { echoesNode: EchoesNode };

const COLUMN_ORDER: GraphNodeKind[] = ['person', 'document', 'event', 'decision', 'milestone'];

function buildLayout(
  nodes: GraphNodeData[],
  edges: AnalysisResult['graphEdges'],
  activeKind: GraphNodeKind | 'all',
  selectedId: string | null
): { flowNodes: Node<EchoesFlowNodeData>[]; flowEdges: Edge[] } {
  const visibleNodes =
    activeKind === 'all' ? nodes : nodes.filter((n) => n.kind === activeKind);
  const visibleIds = new Set(visibleNodes.map((n) => n.id));

  const buckets = new Map<GraphNodeKind, GraphNodeData[]>();
  for (const kind of COLUMN_ORDER) buckets.set(kind, []);
  for (const node of visibleNodes) {
    const arr = buckets.get(node.kind) || [];
    arr.push(node);
    buckets.set(node.kind, arr);
  }

  const flowNodes: Node<EchoesFlowNodeData>[] = [];
  let colIndex = 0;
  for (const kind of COLUMN_ORDER) {
    const items = buckets.get(kind) || [];
    if (items.length === 0) continue;
    const x = colIndex * 290;
    const startY = -((items.length - 1) * 124) / 2;
    items.forEach((record, rowIdx) => {
      flowNodes.push({
        id: record.id,
        type: 'echoesNode',
        position: { x, y: startY + rowIdx * 124 },
        data: { record, isSelected: record.id === selectedId },
      });
    });
    colIndex += 1;
  }

  const flowEdges: Edge[] = edges
    .filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target))
    .map((e) => {
      const highlighted =
        selectedId !== null && (e.source === selectedId || e.target === selectedId);
      return {
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.relation,
        animated: highlighted,
        style: {
          stroke: highlighted ? '#22d3ee' : 'rgba(255,255,255,0.2)',
          strokeWidth: highlighted ? 2 : 1.25,
        },
        labelStyle: {
          fill: highlighted ? '#ecfeff' : '#9c9cb4',
          fontSize: 10.5,
          fontFamily: 'DM Sans, sans-serif',
        },
        labelBgStyle: {
          fill: '#0a0a12',
          fillOpacity: 0.92,
        },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: highlighted ? '#22d3ee' : 'rgba(255,255,255,0.3)',
          width: 14,
          height: 14,
        },
      };
    });

  return { flowNodes, flowEdges };
}

export function ConnectionMapView({
  analysis,
  onOpenDocument,
  onGoToVault,
  heading = 'Knowledge Graph',
}: ConnectionMapViewProps) {
  const [kindFilter, setKindFilter] = useState<GraphNodeKind | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<EchoesFlowNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    if (!analysis) {
      setNodes([]);
      setEdges([]);
      return;
    }
    const { flowNodes, flowEdges } = buildLayout(
      analysis.graphNodes,
      analysis.graphEdges,
      kindFilter,
      selectedId
    );
    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [analysis, kindFilter, selectedId, setNodes, setEdges]);

  const selectedNode = useMemo(() => {
    if (!analysis || !selectedId) return null;
    return analysis.graphNodes.find((n) => n.id === selectedId) || null;
  }, [analysis, selectedId]);

  const relatedEdges = useMemo(() => {
    if (!analysis || !selectedNode) return { incoming: [], outgoing: [] };
    const nodeMap = new Map(analysis.graphNodes.map((n) => [n.id, n]));
    const incoming = analysis.graphEdges
      .filter((e) => e.target === selectedNode.id)
      .map((e) => ({ edge: e, peer: nodeMap.get(e.source) }))
      .filter((x): x is { edge: AnalysisResult['graphEdges'][number]; peer: GraphNodeData } =>
        Boolean(x.peer)
      );
    const outgoing = analysis.graphEdges
      .filter((e) => e.source === selectedNode.id)
      .map((e) => ({ edge: e, peer: nodeMap.get(e.target) }))
      .filter((x): x is { edge: AnalysisResult['graphEdges'][number]; peer: GraphNodeData } =>
        Boolean(x.peer)
      );
    return { incoming, outgoing };
  }, [analysis, selectedNode]);

  if (!analysis) {
    return (
      <div className="echoes-glass rounded-2xl px-6 py-16 text-center">
        <Network className="mx-auto h-7 w-7 text-[#676780]" />
        <h2 className="mt-4 font-display text-xl font-semibold text-white">{heading}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9898b0]">
          Analyze uploaded documents to visualize relationships linking people, documents, events,
          decisions, and milestones.
        </p>
        <button
          type="button"
          onClick={onGoToVault}
          className="mt-6 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
        >
          Add Evidence Documents
        </button>
      </div>
    );
  }

  return (
    <div className="echoes-page-enter space-y-4 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">{heading}</h2>
          <p className="mt-1 text-xs text-[#9c9cb4]">
            Click any node to inspect underlying evidence and trace connected records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white/[0.04] p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'person', label: 'People' },
              { id: 'document', label: 'Docs' },
              { id: 'event', label: 'Events' },
              { id: 'decision', label: 'Decisions' },
              { id: 'milestone', label: 'Milestones' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setKindFilter(tab.id);
                setSelectedId(null);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                kindFilter === tab.id
                  ? 'bg-violet-600/30 text-violet-100'
                  : 'text-[#8e8ea6] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[580px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b12]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_event, node) => setSelectedId(node.id)}
          onPaneClick={() => setSelectedId(null)}
          fitView
          fitViewOptions={{ padding: 0.22 }}
          minZoom={0.3}
          maxZoom={1.6}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="rgba(255,255,255,0.055)" gap={24} size={1} />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(n) => {
              const kind = (n.data as EchoesFlowNodeData | undefined)?.record?.kind || 'event';
              return KIND_STYLE[kind]?.miniColor || '#a78bfa';
            }}
            maskColor="rgba(9, 9, 15, 0.72)"
            pannable
            zoomable
          />
        </ReactFlow>

        <div className="pointer-events-none hidden flex-wrap items-center gap-3 rounded-lg border border-white/[0.08] bg-[#11111a]/90 px-3 py-1.5 text-[11px] sm:absolute sm:left-16 sm:top-4 sm:flex">
          {COLUMN_ORDER.map((kind) => (
            <span key={kind} className={KIND_STYLE[kind].text}>
              {KIND_STYLE[kind].label}
            </span>
          ))}
        </div>

        {selectedNode && (
          <aside className="absolute bottom-3 left-3 right-3 z-20 max-h-[60%] overflow-y-auto rounded-xl border border-white/12 bg-[#12121b]/95 p-5 shadow-2xl backdrop-blur-md sm:bottom-4 sm:left-auto sm:right-4 sm:top-4 sm:max-h-none sm:w-[320px]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className={`text-[11px] font-medium ${KIND_STYLE[selectedNode.kind].text}`}>
                  {KIND_STYLE[selectedNode.kind].label}
                  {selectedNode.dateDisplay ? ` · ${selectedNode.dateDisplay}` : ''}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-white">
                  {selectedNode.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close inspector"
                className="rounded-md p-1 text-[#8a8aa2] hover:bg-white/[0.07] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-[#c0c0d4]">
              {selectedNode.summary}
            </p>

            {selectedNode.evidence && (
              <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#0a0a11] p-3">
                <p className="text-[10.5px] font-medium text-[#7e7e98]">Supporting evidence</p>
                <p className="mt-1 text-xs italic leading-relaxed text-[#dcdcea]">
                  “{selectedNode.evidence}”
                </p>
              </div>
            )}

            {selectedNode.sourceDocument && (
              <button
                type="button"
                onClick={() => onOpenDocument(selectedNode.sourceDocument!)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200"
              >
                <FileText className="h-3.5 w-3.5" />
                Open {selectedNode.sourceDocument}
              </button>
            )}

            {(relatedEdges.incoming.length > 0 || relatedEdges.outgoing.length > 0) && (
              <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-4">
                {relatedEdges.outgoing.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-[#808098]">Outgoing links</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {relatedEdges.outgoing.map(({ edge, peer }) => (
                        <li key={edge.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(peer.id)}
                            className="w-full rounded-md bg-white/[0.03] px-2.5 py-1.5 text-left text-xs text-[#d6d6e6] hover:bg-cyan-500/15"
                          >
                            <span className="text-[#8d8da6]">{edge.relation} → </span>
                            <span className="font-medium text-white">{peer.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {relatedEdges.incoming.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-[#808098]">Incoming links</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {relatedEdges.incoming.map(({ edge, peer }) => (
                        <li key={edge.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(peer.id)}
                            className="w-full rounded-md bg-white/[0.03] px-2.5 py-1.5 text-left text-xs text-[#d6d6e6] hover:bg-cyan-500/15"
                          >
                            <span className="font-medium text-white">{peer.label}</span>
                            <span className="text-[#8d8da6]"> → {edge.relation}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
