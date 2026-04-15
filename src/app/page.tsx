"use client";

import { StixProvider, useStixStore } from "@/hooks/use-stix-store";
import { AppShell } from "@/components/app-shell";
import { ObjectCreator } from "@/components/object-creator";
import { ObjectList } from "@/components/object-list";
import { RelationshipBuilder } from "@/components/relationship-builder";
import { GraphView } from "@/components/graph-view";
import { BundleExport } from "@/components/bundle-export";

function MainContent() {
  const { state } = useStixStore();

  switch (state.view) {
    case "create": return <ObjectCreator />;
    case "list": return <ObjectList />;
    case "relationships": return <RelationshipBuilder />;
    case "graph": return <GraphView />;
    case "export": return <BundleExport />;
  }
}

export default function Page() {
  return (
    <StixProvider>
      <AppShell>
        <MainContent />
      </AppShell>
    </StixProvider>
  );
}
