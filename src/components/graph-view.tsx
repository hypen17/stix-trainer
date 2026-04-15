"use client";

import { useState, useMemo } from "react";
import { useStixStore, getDisplayName } from "@/hooks/use-stix-store";
import { GraphCanvas, type GraphNode, type GraphEdge } from "./graph-canvas";
import { STIX_TYPE_COLORS } from "@/lib/stix-constants";
import { SCHEMA_MAP } from "@/lib/stix-schemas";

const LAYOUTS = ["cose", "circle", "grid", "breadthfirst"] as const;

export function GraphView() {
  const { caseObjects, getObjectLabel } = useStixStore();
  const [layout, setLayout] = useState<string>("cose");
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const { nodes, edges } = useMemo(() => {
    const nodeSet = new Set<string>();
    const graphNodes: GraphNode[] = [];
    const graphEdges: GraphEdge[] = [];

    for (const obj of caseObjects) {
      if (obj.type === "relationship" || obj.type === "sighting") continue;
      nodeSet.add(obj.id);
      graphNodes.push({
        id: obj.id,
        label: getDisplayName(obj),
        type: obj.type,
      });
    }

    for (const obj of caseObjects) {
      if (obj.type === "relationship") {
        const src = obj.source_ref as string;
        const tgt = obj.target_ref as string;
        if (nodeSet.has(src) && nodeSet.has(tgt)) {
          graphEdges.push({
            id: obj.id,
            source: src,
            target: tgt,
            label: obj.relationship_type as string,
          });
        }
      } else if (obj.type === "sighting") {
        const sightedRef = obj.sighting_of_ref as string;
        if (nodeSet.has(sightedRef)) {
          if (!nodeSet.has(obj.id)) {
            nodeSet.add(obj.id);
            graphNodes.push({
              id: obj.id,
              label: `Sighting${obj.count ? ` (x${obj.count})` : ""}`,
              type: "sighting",
            });
          }
          graphEdges.push({
            id: `${obj.id}-edge`,
            source: obj.id,
            target: sightedRef,
            label: "sighting-of",
            dashed: true,
          });
        }
      }
    }

    return { nodes: graphNodes, edges: graphEdges };
  }, [caseObjects]);

  const selectedObj = selectedNode ? caseObjects.find(o => o.id === selectedNode) : null;
  const usedTypes = [...new Set(nodes.map(n => n.type))];

  return (
    <div>
      <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>Graph</h2>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        {nodes.length} nodes, {edges.length} edges
      </p>

      <div className="panel" style={{ padding: 20 }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)" }}>Layout:</span>
          <div className="tabs">
            {LAYOUTS.map(l => (
              <button key={l} type="button" className={`tab${layout === l ? " active" : ""}`} onClick={() => setLayout(l)}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {nodes.length === 0 ? (
          <div style={{ padding: 60, textAlign: "center", color: "var(--muted)", fontSize: 14 }}>
            No objects to display. Create some STIX objects first.
          </div>
        ) : (
          <GraphCanvas
            key={layout}
            nodes={nodes}
            edges={edges}
            layout={layout}
            onNodeClick={setSelectedNode}
          />
        )}

        {usedTypes.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14, padding: "8px 0" }}>
            {usedTypes.map(type => (
              <div key={type} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--muted)" }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: STIX_TYPE_COLORS[type] || "#667085" }} />
                {type}
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedObj && (
        <div className="panel" style={{ padding: 20, marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              {SCHEMA_MAP.get(selectedObj.type)?.label || selectedObj.type}
            </h3>
            <button type="button" className="button small secondary" onClick={() => setSelectedNode(null)}>Close</button>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {Object.entries(selectedObj).filter(([k]) => !k.startsWith("_")).map(([key, val]) => (
              <div key={key} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: "var(--muted)" }}>{key}</span>
                <span style={{ wordBreak: "break-all" }}>
                  {typeof val === "object" ? JSON.stringify(val) :
                   key.endsWith("_ref") ? getObjectLabel(val as string) :
                   String(val)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
