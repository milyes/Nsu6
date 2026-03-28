import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { X, Activity, Shield, Zap, AlertTriangle, Link as LinkIcon, Info, ChevronRight, Copy, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
  label: string;
  status: 'operational' | 'monitored' | 'warning' | 'critical';
  description?: string;
  alerts?: string[];
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  value: number;
}

const nodes: Node[] = [
  { 
    id: 'core', 
    group: 1, 
    label: 'Core Kernel', 
    status: 'operational',
    description: 'Noyau central MILYES_IA v9. Orchestre l\'ensemble des opérations de sécurité et de traitement.',
    alerts: []
  },
  { 
    id: 'neural', 
    group: 1, 
    label: 'Neural Engine', 
    status: 'operational',
    description: 'Moteur d\'apprentissage profond pour la détection proactive des menaces.',
    alerts: []
  },
  { 
    id: 'firewall', 
    group: 1, 
    label: 'Security Firewall', 
    status: 'operational',
    description: 'Barrière de protection périmétrique avec inspection profonde des paquets.',
    alerts: []
  },
  { 
    id: 'data', 
    group: 1, 
    label: 'Data Sovereignty', 
    status: 'monitored',
    description: 'Module de contrôle de la localisation et de l\'intégrité des données souveraines.',
    alerts: ['Audit de conformité en cours']
  },
  { 
    id: 'gateway', 
    group: 2, 
    label: 'External Gateway', 
    status: 'monitored',
    description: 'Point d\'entrée/sortie pour les communications externes sécurisées.',
    alerts: ['Trafic inhabituel détecté en provenance de la zone EMEA']
  },
  { 
    id: 'node-mtl', 
    group: 3, 
    label: 'Node Montréal', 
    status: 'operational',
    description: 'Nœud de traitement régional situé au Canada.',
    alerts: []
  },
  { 
    id: 'node-par', 
    group: 3, 
    label: 'Node Paris', 
    status: 'warning',
    description: 'Nœud de traitement régional situé en France.',
    alerts: ['Latence élevée détectée sur la liaison transatlantique']
  },
  { 
    id: 'node-alg', 
    group: 3, 
    label: 'Node Algiers', 
    status: 'operational',
    description: 'Nœud de traitement régional situé en Algérie.',
    alerts: []
  },
  { 
    id: 'node-cas', 
    group: 3, 
    label: 'Node Casablanca', 
    status: 'operational',
    description: 'Nœud de traitement régional situé au Maroc.',
    alerts: []
  },
  { 
    id: 'node-tun', 
    group: 3, 
    label: 'Node Tunis', 
    status: 'critical',
    description: 'Nœud de traitement régional situé en Tunisie.',
    alerts: ['Échec de synchronisation critique', 'Surcharge processeur > 95%']
  },
];

const links: Link[] = [
  { source: 'core', target: 'neural', value: 5 },
  { source: 'core', target: 'firewall', value: 5 },
  { source: 'core', target: 'data', value: 3 },
  { source: 'firewall', target: 'gateway', value: 4 },
  { source: 'gateway', target: 'node-mtl', value: 2 },
  { source: 'gateway', target: 'node-par', value: 2 },
  { source: 'gateway', target: 'node-alg', value: 2 },
  { source: 'gateway', target: 'node-cas', value: 2 },
  { source: 'gateway', target: 'node-tun', value: 2 },
  { source: 'core', target: 'node-mtl', value: 1 },
];

export const NetworkMap: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g');

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    const simulation = d3.forceSimulation<Node>(nodes)
      .force('link', d3.forceLink<Node, Link>(links).id(d => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-500))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(60));

    // Link lines
    const link = g.append('g')
      .attr('stroke', 'rgba(255, 255, 255, 0.1)')
      .attr('stroke-opacity', 0.6)
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke-width', d => Math.sqrt(d.value) * 2)
      .attr('class', 'network-link');

    // Animated traffic flow (dashes)
    link.attr('stroke-dasharray', '5, 5')
      .append('animate')
      .attr('attributeName', 'stroke-dashoffset')
      .attr('from', '100')
      .attr('to', '0')
      .attr('dur', '3s')
      .attr('repeatCount', 'indefinite');

    // Node groups
    const node = g.append('g')
      .selectAll('.node')
      .data(nodes)
      .join('g')
      .attr('class', 'node cursor-pointer')
      .on('click', (event, d) => {
        setSelectedNode(d);
        event.stopPropagation();
      })
      .call(d3.drag<SVGGElement, Node>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any);

    // Node circles
    node.append('circle')
      .attr('r', d => d.group === 1 ? 25 : 18)
      .attr('fill', '#0a0a0a')
      .attr('stroke', d => {
        switch (d.status) {
          case 'operational': return '#00ff41';
          case 'monitored': return '#3b82f6';
          case 'warning': return '#eab308';
          case 'critical': return '#ef4444';
          default: return '#ffffff';
        }
      })
      .attr('stroke-width', 2)
      .attr('class', 'glow-border transition-all duration-300');

    // Node labels
    node.append('text')
      .attr('dy', d => d.group === 1 ? 45 : 35)
      .attr('text-anchor', 'middle')
      .attr('fill', 'rgba(255, 255, 255, 0.8)')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text(d => d.label);

    // Status indicator pulse
    node.append('circle')
      .attr('r', 4)
      .attr('cx', 15)
      .attr('cy', -15)
      .attr('fill', d => {
        switch (d.status) {
          case 'operational': return '#00ff41';
          case 'monitored': return '#3b82f6';
          case 'warning': return '#eab308';
          case 'critical': return '#ef4444';
          default: return '#ffffff';
        }
      })
      .append('animate')
      .attr('attributeName', 'opacity')
      .attr('values', '1;0.2;1')
      .attr('dur', '2s')
      .attr('repeatCount', 'indefinite');

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Click on background to deselect
    svg.on('click', () => setSelectedNode(null));

    return () => {
      simulation.stop();
    };
  }, []);

  const getConnectedNodes = (nodeId: string) => {
    return links
      .filter(l => {
        const sourceId = typeof l.source === 'string' ? l.source : (l.source as Node).id;
        const targetId = typeof l.target === 'string' ? l.target : (l.target as Node).id;
        return sourceId === nodeId || targetId === nodeId;
      })
      .map(l => {
        const sourceId = typeof l.source === 'string' ? l.source : (l.source as Node).id;
        const targetId = typeof l.target === 'string' ? l.target : (l.target as Node).id;
        const otherId = sourceId === nodeId ? targetId : sourceId;
        return nodes.find(n => n.id === otherId);
      })
      .filter(Boolean) as Node[];
  };

  return (
    <div className="w-full h-full relative bg-black/20 rounded-2xl border border-white/5 overflow-hidden flex">
      <div className="flex-1 relative">
        <div className="absolute top-4 left-4 z-10 space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#00ff41] rounded-full" />
            <span className="text-[10px] font-mono text-white/60 uppercase">Opérationnel</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span className="text-[10px] font-mono text-white/60 uppercase">Surveillé</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full" />
            <span className="text-[10px] font-mono text-white/60 uppercase">Avertissement</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            <span className="text-[10px] font-mono text-white/60 uppercase">Critique</span>
          </div>
        </div>
        
        <div className="absolute top-4 right-4 z-10">
          <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-mono text-white/40">
            Zoom: Molette | Drag: Clic
          </div>
        </div>

        <svg ref={svgRef} className="w-full h-full cursor-move" />
      </div>

      {/* Side Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-80 border-l border-white/10 bg-[#0a0a0a]/95 backdrop-blur-xl z-20 flex flex-col"
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center border",
                  selectedNode.status === 'operational' ? "bg-green-500/10 border-green-500/30 text-green-500" :
                  selectedNode.status === 'monitored' ? "bg-blue-500/10 border-blue-500/30 text-blue-500" :
                  selectedNode.status === 'warning' ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-500" :
                  "bg-red-500/10 border-red-500/30 text-red-500"
                )}>
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{selectedNode.label}</h4>
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-mono text-white/40 uppercase">{selectedNode.id}</p>
                    <button 
                      onClick={() => handleCopy(selectedNode.id)}
                      className="p-1 hover:bg-white/5 rounded-md transition-colors"
                      title="Copier l'ID"
                    >
                      {copied ? (
                        <Check className="w-2.5 h-2.5 text-green-500" />
                      ) : (
                        <Copy className="w-2.5 h-2.5 text-white/20" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedNode(null)}
                className="p-1 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-white/40" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Status Section */}
              <section className="space-y-3">
                <h5 className="text-[10px] font-mono text-white/40 uppercase tracking-widest flex items-center gap-2">
                  <Info className="w-3 h-3" /> État du Nœud
                </h5>
                <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-white/60">Statut</span>
                    <span className={cn(
                      "text-xs font-bold uppercase",
                      selectedNode.status === 'operational' ? "text-green-500" :
                      selectedNode.status === 'monitored' ? "text-blue-500" :
                      selectedNode.status === 'warning' ? "text-yellow-500" :
                      "text-red-500"
                    )}>{selectedNode.status}</span>
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed">
                    {selectedNode.description}
                  </p>
                </div>
              </section>

              {/* Alerts Section */}
              <section className="space-y-3">
                <h5 className="text-[10px] font-mono text-white/40 uppercase tracking-widest flex items-center gap-2">
                  <AlertTriangle className="w-3 h-3" /> Alertes Actives
                </h5>
                <div className="space-y-2">
                  {selectedNode.alerts && selectedNode.alerts.length > 0 ? (
                    selectedNode.alerts.map((alert, idx) => (
                      <div key={idx} className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 flex gap-3">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        <span className="text-[11px] text-red-200/80">{alert}</span>
                      </div>
                    ))
                  ) : (
                    <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-3 flex gap-3">
                      <Shield className="w-4 h-4 text-green-400 shrink-0" />
                      <span className="text-[11px] text-green-200/80">Aucune alerte détectée</span>
                    </div>
                  )}
                </div>
              </section>

              {/* Connections Section */}
              <section className="space-y-3">
                <h5 className="text-[10px] font-mono text-white/40 uppercase tracking-widest flex items-center gap-2">
                  <LinkIcon className="w-3 h-3" /> Liaisons Actives
                </h5>
                <div className="space-y-2">
                  {getConnectedNodes(selectedNode.id).map((conn, idx) => (
                    <div key={idx} className="bg-white/5 border border-white/5 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          conn.status === 'operational' ? "bg-green-500" :
                          conn.status === 'monitored' ? "bg-blue-500" :
                          conn.status === 'warning' ? "bg-yellow-500" :
                          "bg-red-500"
                        )} />
                        <span className="text-xs text-white/80">{conn.label}</span>
                      </div>
                      <ChevronRight className="w-3 h-3 text-white/20" />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-6 border-t border-white/10 bg-black/20">
              <button className="w-full py-2 bg-[#00ff41]/10 border border-[#00ff41]/30 text-[#00ff41] text-xs font-bold rounded-lg hover:bg-[#00ff41]/20 transition-all">
                Lancer Diagnostic Nœud
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
