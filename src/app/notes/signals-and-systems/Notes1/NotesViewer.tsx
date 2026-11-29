
"use client";

import VerticalNotesReader from "../../../components/VerticalNotesReader";

export default function NotesViewer() {
  return (
    <VerticalNotesReader
      title="Signals and Systems"
      setName="Notes Set 1"
      totalPages={48}
      imageDirectory="/notes/signals-and-systems/Notes1"
      storageKey="elevit-signals-and-systems-notes1-page"
      extension="jpg"
    />
  );
}
