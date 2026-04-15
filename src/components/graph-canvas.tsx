"use client";

import { useEffect, useRef, useCallback } from "react";
import cytoscape from "cytoscape";
import { STIX_TYPE_COLORS, STIX_TYPE_SHAPES } from "@/lib/stix-constants";

export interface GraphNode {
  id: string;
  label: string;
  type: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  dashed?: boolean;
}

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  height?: number;
  layout?: string;
  onNodeClick?: (nodeId: string) => void;
}

export function GraphCanvas({ nodes, edges, height = 520, layout = "cose", onNodeClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  const initGraph = useCallback(() => {
    if (!containerRef.current) return;
    if (cyRef.current) cyRef.current.destroy();

    const elements: cytoscape.ElementDefinition[] = [
      ...nodes.map(node => ({
        data: { id: node.id, label: node.label, type: node.type }
      })),
      ...edges.map(edge => ({
        data: { id: edge.id, source: edge.source, target: edge.target, label: edge.label, dashed: edge.dashed }
      }))
    ];

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: "node",
          style: {
            label: "data(label)",
            "text-valign": "bottom",
            "text-halign": "center",
            "font-size": "10px",
            "text-margin-y": 6,
            "text-max-width": "120px",
            "text-wrap": "ellipsis",
            color: "#333",
            width: 36,
            height: 36,
            "border-width": 2,
            "border-color": (ele: cytoscape.NodeSingular) => STIX_TYPE_COLORS[ele.data("type")] ?? "#667085",
            "background-color": (ele: cytoscape.NodeSingular) => {
              const c = STIX_TYPE_COLORS[ele.data("type")] ?? "#667085";
              return c + "30";
            },
            shape: (ele: cytoscape.NodeSingular) => (STIX_TYPE_SHAPES[ele.data("type")] ?? "ellipse") as cytoscape.Css.NodeShape,
          }
        },
        {
          selector: "node:selected",
          style: {
            "border-width": 4,
            "border-color": "#2563eb",
            "background-color": "rgba(37, 99, 235, 0.25)"
          }
        },
        {
          selector: "edge",
          style: {
            width: 2,
            "line-color": "#c4c9d4",
            "target-arrow-color": "#c4c9d4",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            label: "data(label)",
            "font-size": "9px",
            "text-rotation": "autorotate",
            color: "#888",
            "text-background-color": "white",
            "text-background-opacity": 0.85,
            "text-background-padding": "2px",
          }
        },
        {
          selector: "edge[?dashed]",
          style: {
            "line-style": "dashed",
            "line-dash-pattern": [6, 3],
          }
        },
        {
          selector: "edge:selected",
          style: {
            "line-color": "#2563eb",
            "target-arrow-color": "#2563eb",
            width: 3,
          }
        }
      ],
      layout: {
        name: layout,
        ...(layout === "cose" ? {
          animate: true,
          animationDuration: 800,
          nodeRepulsion: () => 8000,
          idealEdgeLength: () => 140,
          gravity: 0.3,
          numIter: 500,
          randomize: true,
          componentSpacing: 120,
        } : {}),
      } as cytoscape.LayoutOptions,
      minZoom: 0.2,
      maxZoom: 4,
      wheelSensitivity: 0.3,
    });

    cy.on("tap", "node", (evt) => {
      const id = evt.target.data("id");
      if (onNodeClick && id) onNodeClick(id);
    });

    cy.on("mouseover", "node", (evt) => {
      evt.target.style("border-width", 4);
      containerRef.current!.style.cursor = "pointer";
    });

    cy.on("mouseout", "node", (evt) => {
      if (!evt.target.selected()) evt.target.style("border-width", 2);
      containerRef.current!.style.cursor = "default";
    });

    cyRef.current = cy;
  }, [nodes, edges, layout, onNodeClick]);

  useEffect(() => {
    initGraph();
    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [initGraph]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height,
        borderRadius: 18,
        border: "1px solid var(--line)",
        background: "rgba(245,247,251,0.7)"
      }}
    />
  );
}
