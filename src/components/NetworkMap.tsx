import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
  label: string;
  status: 'operational' | 'monitored' | 'warning' | 'critical';
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  value: number;
}

const nodes: Node[] = [
  { id: 'core', group: 1, label: 'Core Kernel', status: 'operational' },
  { id: 'neural', group: 1, label: 'Neural Engine', status: 'operational' },
  { id: 'firewall', group: 1, label: 'Security Firewall', status: 'operational' },
  { id: 'data', group: 1, label: 'Data Sovereignty', status: 'monitored' },
  { id: 'gateway', group: 2, label: 'External Gateway', status: 'monitored' },
  { id: 'node-mtl', group: 3, label: 'Node Montréal', status: 'operational' },
  { id: 'node-par', group: 3, label: 'Node Paris', status: 'warning' },
  { id: 'node-alg', group: 3, label: 'Node Algiers', status: 'operational' },
  { id: 'node-cas', group: 3, label: 'Node Casablanca', status: 'operational' },
  { id: 'node-tun', group: 3, label: 'Node Tunis', status: 'critical' },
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
      .attr('class', 'node')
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
      .attr('class', 'glow-border');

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

    return () => {
      simulation.stop();
    };
  }, []);

  return (
    <div className="w-full h-full relative bg-black/20 rounded-2xl border border-white/5 overflow-hidden">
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
  );
};
