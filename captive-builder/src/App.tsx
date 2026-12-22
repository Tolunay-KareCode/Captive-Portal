import { useEffect, useMemo, useState } from 'react';
import { BuilderCanvas } from './components/BuilderCanvas';
import { ElementorSidebar } from './components/ElementorSidebar';
import { TopBar } from './components/TopBar';
import {
  INITIAL_DOCUMENT,
  createBlock,
  resolveHoliday,
} from './data/defaults';
import type {
  AuthStep,
  BlockProps,
  BlockType,
  BuilderDocument,
  EditorMode,
  HolidayRule,
  PageStyle,
  PreviewDevice,
  SidebarTab,
} from './types/builder';

const STORAGE_KEY = 'aurelia_elementor_builder_v1';

function loadDocument(): BuilderDocument {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DOCUMENT;
    const parsed = JSON.parse(raw) as BuilderDocument;
    if (Array.isArray(parsed.blocks) && parsed.page) return parsed;
    return INITIAL_DOCUMENT;
  } catch {
    return INITIAL_DOCUMENT;
  }
}

export default function App() {
  const [history, setHistory] = useState<{
    past: BuilderDocument[];
    present: BuilderDocument;
    future: BuilderDocument[];
  }>(() => ({
    past: [],
    present: loadDocument(),
    future: [],
  }));

  const [mode, setMode] = useState<EditorMode>('edit');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('widgets');
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [step, setStep] = useState<AuthStep>('credentials');
  const [simulatedDate, setSimulatedDate] = useState('2026-12-22');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    INITIAL_DOCUMENT.blocks[1]?.id ?? null
  );
  const [draggingWidgetType, setDraggingWidgetType] = useState<BlockType | null>(null);

  const doc = history.present;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // ignore quota errors
    }
  }, [doc]);

  const commit = (updater: (prev: BuilderDocument) => BuilderDocument) => {
    setHistory((h) => {
      const next = updater(h.present);
      return {
        past: [...h.past.slice(-24), h.present],
        present: next,
        future: [],
      };
    });
  };

  const undo = () => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [h.present, ...h.future],
      };
    });
  };

  const redo = () => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      return {
        past: [...h.past, h.present],
        present: next,
        future: h.future.slice(1),
      };
    });
  };

  // Global Cmd+Z / Cmd+Shift+Z shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const selectedBlock = useMemo(
    () => doc.blocks.find((b) => b.id === selectedBlockId) ?? null,
    [doc.blocks, selectedBlockId]
  );

  const activeHoliday = useMemo(
    () =>
      doc.page.calendarEnabled
        ? resolveHoliday(simulatedDate, doc.page.holidayRules)
        : null,
    [doc.page.calendarEnabled, simulatedDate, doc.page.holidayRules]
  );

  const handleInsertWidgetAt = (type: BlockType, targetIndex: number) => {
    const block = createBlock(type);
    commit((prev) => {
      const nextBlocks = [...prev.blocks];
      const clamped = Math.max(0, Math.min(targetIndex, nextBlocks.length));
      nextBlocks.splice(clamped, 0, block);
      return { ...prev, blocks: nextBlocks };
    });
    setSelectedBlockId(block.id);
    setSidebarTab('inspector');
  };

  const handleReorderBlocks = (draggedId: string, targetIndex: number) => {
    commit((prev) => {
      const currentIndex = prev.blocks.findIndex((b) => b.id === draggedId);
      if (currentIndex === -1) return prev;
      const nextBlocks = [...prev.blocks];
      const [moved] = nextBlocks.splice(currentIndex, 1);
      const adjusted = currentIndex < targetIndex ? targetIndex - 1 : targetIndex;
      const clamped = Math.max(0, Math.min(adjusted, nextBlocks.length));
      nextBlocks.splice(clamped, 0, moved);
      return { ...prev, blocks: nextBlocks };
    });
  };

  const handleMoveBlock = (id: string, dir: -1 | 1) => {
    commit((prev) => {
      const idx = prev.blocks.findIndex((b) => b.id === id);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.blocks.length) return prev;
      const nextBlocks = [...prev.blocks];
      const [moved] = nextBlocks.splice(idx, 1);
      nextBlocks.splice(target, 0, moved);
      return { ...prev, blocks: nextBlocks };
    });
  };

  const handleUpdateBlockProps = (id: string, patch: Partial<BlockProps>) => {
    commit((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === id ? { ...b, props: { ...b.props, ...patch } } : b
      ),
    }));
  };

  const handleToggleVisibility = (id: string) => {
    commit((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === id ? { ...b, visible: !b.visible } : b
      ),
    }));
  };

  const handleDuplicate = (id: string) => {
    const source = doc.blocks.find((b) => b.id === id);
    if (!source) return;
    const copy = {
      ...source,
      id: `${source.type}-${Date.now()}`,
      props: { ...source.props },
    };
    commit((prev) => {
      const idx = prev.blocks.findIndex((b) => b.id === id);
      const nextBlocks = [...prev.blocks];
      nextBlocks.splice(idx + 1, 0, copy);
      return { ...prev, blocks: nextBlocks };
    });
    setSelectedBlockId(copy.id);
  };

  const handleDelete = (id: string) => {
    commit((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== id),
    }));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const handleUpdatePage = (patch: Partial<PageStyle>) => {
    commit((prev) => ({
      ...prev,
      page: { ...prev.page, ...patch },
    }));
  };

  const handleUpdateHoliday = (id: string, patch: Partial<HolidayRule>) => {
    commit((prev) => ({
      ...prev,
      page: {
        ...prev.page,
        holidayRules: prev.page.holidayRules.map((r) =>
          r.id === id ? { ...r, ...patch } : r
        ),
      },
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurelia-captive-builder.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#141417]">
      <TopBar
        mode={mode}
        onModeChange={setMode}
        device={device}
        onDeviceChange={setDevice}
        step={step}
        onStepChange={setStep}
        simulatedDate={simulatedDate}
        onChangeDate={setSimulatedDate}
        activeHoliday={activeHoliday}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={undo}
        onRedo={redo}
        onReset={() => {
          commit(() => INITIAL_DOCUMENT);
          setSelectedBlockId(INITIAL_DOCUMENT.blocks[1]?.id ?? null);
          setSimulatedDate('2026-12-22');
          setStep('credentials');
        }}
        onExportJson={handleExportJson}
      />

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {mode === 'edit' && (
          <ElementorSidebar
            tab={sidebarTab}
            onTabChange={setSidebarTab}
            blocks={doc.blocks}
            selectedBlock={selectedBlock}
            onSelectBlock={(id) => {
              setSelectedBlockId(id);
              setSidebarTab('inspector');
            }}
            onAddWidget={(type) => handleInsertWidgetAt(type, doc.blocks.length)}
            onStartWidgetDrag={setDraggingWidgetType}
            onEndDrag={() => setDraggingWidgetType(null)}
            onUpdateBlockProps={handleUpdateBlockProps}
            onToggleBlockVisibility={handleToggleVisibility}
            onDuplicateBlock={handleDuplicate}
            onDeleteBlock={handleDelete}
            page={doc.page}
            onUpdatePage={handleUpdatePage}
            simulatedDate={simulatedDate}
            onChangeDate={setSimulatedDate}
            onUpdateHoliday={handleUpdateHoliday}
          />
        )}

        <BuilderCanvas
          mode={mode}
          device={device}
          step={step}
          onStepChange={setStep}
          blocks={doc.blocks}
          page={doc.page}
          activeHoliday={activeHoliday}
          selectedBlockId={selectedBlockId}
          onSelectBlock={(id) => {
            setSelectedBlockId(id);
            setSidebarTab('inspector');
          }}
          onUpdateBlockProps={handleUpdateBlockProps}
          onMoveBlock={handleMoveBlock}
          onDuplicateBlock={handleDuplicate}
          onDeleteBlock={handleDelete}
          onReorderBlocks={handleReorderBlocks}
          onInsertWidgetAt={handleInsertWidgetAt}
          draggingWidgetType={draggingWidgetType}
          onEndDrag={() => setDraggingWidgetType(null)}
        />
      </div>
    </div>
  );
}
