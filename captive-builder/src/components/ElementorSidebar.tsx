import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  CalendarDays,
  Copy,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Heading,
  KeyRound,
  LayoutGrid,
  Megaphone,
  Minus,
  Moon,
  MousePointerClick,
  MoveVertical,
  Palette,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { BACKGROUND_OPTIONS, WIDGET_CATALOG } from '../data/defaults';
import type {
  BlockProps,
  BlockType,
  FontPair,
  HolidayRule,
  PageStyle,
  PortalBlock,
  SidebarTab,
  TextAlign,
} from '../types/builder';

interface ElementorSidebarProps {
  tab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  blocks: PortalBlock[];
  selectedBlock: PortalBlock | null;
  onSelectBlock: (id: string) => void;
  onAddWidget: (type: BlockType) => void;
  onStartWidgetDrag: (type: BlockType) => void;
  onEndDrag: () => void;
  onUpdateBlockProps: (id: string, patch: Partial<BlockProps>) => void;
  onToggleBlockVisibility: (id: string) => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  page: PageStyle;
  onUpdatePage: (patch: Partial<PageStyle>) => void;
  simulatedDate: string;
  onChangeDate: (date: string) => void;
  onUpdateHoliday: (id: string, patch: Partial<HolidayRule>) => void;
}

const WIDGET_ICONS: Record<BlockType, typeof Heading> = {
  'brand-header': Sparkles,
  'holiday-banner': CalendarDays,
  heading: Heading,
  'credentials-form': KeyRound,
  'kvkk-consent': ShieldCheck,
  'cta-button': MousePointerClick,
  'promo-card': Megaphone,
  divider: Minus,
  spacer: MoveVertical,
  'trust-footer': FileText,
};

const ACCENT_SWATCHES = ['#141311', '#FAF9F6', '#C99A49', '#0F766E', '#B91C1C', '#2563EB'];

export function ElementorSidebar({
  tab,
  onTabChange,
  blocks,
  selectedBlock,
  onSelectBlock,
  onAddWidget,
  onStartWidgetDrag,
  onEndDrag,
  onUpdateBlockProps,
  onToggleBlockVisibility,
  onDuplicateBlock,
  onDeleteBlock,
  page,
  onUpdatePage,
  simulatedDate,
  onChangeDate,
  onUpdateHoliday,
}: ElementorSidebarProps) {
  const [inspectorSub, setInspectorSub] = useState<'content' | 'style'>('content');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdatePage({ customBackgroundUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const renderAlignment = (block: PortalBlock) => {
    const current = block.props.align ?? 'left';
    return (
      <div className="space-y-1.5">
        <span className="text-[10.5px] text-zinc-400">Hizalama</span>
        <div className="grid grid-cols-3 gap-1">
          {([
            { id: 'left', icon: AlignLeft },
            { id: 'center', icon: AlignCenter },
            { id: 'right', icon: AlignRight },
          ] as Array<{ id: TextAlign; icon: typeof AlignLeft }>).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onUpdateBlockProps(block.id, { align: item.id })}
                className={`h-8 rounded-md border flex items-center justify-center transition cursor-pointer ${
                  current === item.id
                    ? 'border-[#C99A49] bg-[#C99A49]/15 text-white'
                    : 'border-white/[0.08] bg-[#1e1e23] text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <aside className="w-full lg:w-[316px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#141417] text-[#F4F3F0] flex flex-col max-h-[44vh] lg:max-h-none z-20">
      {/* Elementor Top 3 Tabs */}
      <nav className="shrink-0 grid grid-cols-3 border-b border-white/[0.08]">
        {([
          { id: 'widgets', label: 'Bileşenler', icon: LayoutGrid },
          { id: 'inspector', label: 'Düzenle', icon: Sliders },
          { id: 'page', label: 'Sayfa', icon: Palette },
        ] as const).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`h-11 text-[11px] font-medium flex flex-col items-center justify-center gap-0.5 border-b-2 transition cursor-pointer ${
                active
                  ? 'border-[#C99A49] text-white bg-white/[0.03]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* === TAB 1: DRAGGABLE WIDGET PALETTE === */}
        {tab === 'widgets' && (
          <div className="space-y-4">
            <div>
              <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
                Bir bileşeni sağdaki kartın içine <strong className="text-zinc-200">sürükleyip bırakın</strong> veya tıklayarak ekleyin.
              </p>

              <div className="grid grid-cols-2 gap-2">
                {WIDGET_CATALOG.map((widget) => {
                  const Icon = WIDGET_ICONS[widget.type];
                  const alreadyExists =
                    widget.singleton && blocks.some((b) => b.type === widget.type);
                  return (
                    <div
                      key={widget.type}
                      draggable={!alreadyExists}
                      onDragStart={(e) => {
                        if (alreadyExists) {
                          e.preventDefault();
                          return;
                        }
                        e.dataTransfer.setData('text/cb-widget-type', widget.type);
                        e.dataTransfer.effectAllowed = 'copy';
                        onStartWidgetDrag(widget.type);
                      }}
                      onDragEnd={onEndDrag}
                      onClick={() => {
                        if (!alreadyExists) onAddWidget(widget.type);
                      }}
                      className={`group rounded-lg border p-2.5 text-left transition flex flex-col items-center text-center gap-1.5 select-none ${
                        alreadyExists
                          ? 'border-white/[0.05] bg-white/[0.02] opacity-40 cursor-not-allowed'
                          : 'border-white/[0.09] bg-[#1c1c21] hover:border-[#C99A49]/65 hover:bg-[#23232a] cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-zinc-300 group-hover:text-[#E6C580] transition" strokeWidth={1.7} />
                      <div className="text-[11px] font-medium text-zinc-100 leading-tight">
                        {widget.label}
                      </div>
                      <div className="text-[9.5px] text-zinc-500 leading-tight">
                        {alreadyExists ? 'Kartta mevcut' : widget.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Layers Navigator */}
            <div className="pt-3 border-t border-white/[0.08] space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Katman Yapısı ({blocks.length})
              </div>
              <div className="space-y-1">
                {blocks.map((blk) => {
                  const def = WIDGET_CATALOG.find((w) => w.type === blk.type);
                  const active = selectedBlock?.id === blk.id;
                  return (
                    <div
                      key={blk.id}
                      onClick={() => {
                        onSelectBlock(blk.id);
                        onTabChange('inspector');
                      }}
                      className={`px-2 py-1.5 rounded-md border flex items-center gap-2 text-[11px] transition cursor-pointer ${
                        active
                          ? 'border-[#C99A49]/60 bg-[#C99A49]/12 text-white'
                          : 'border-transparent hover:bg-white/[0.05] text-zinc-300'
                      } ${!blk.visible ? 'opacity-45' : ''}`}
                    >
                      <GripVertical className="w-3 h-3 text-zinc-600 shrink-0" />
                      <span className="truncate flex-1">{def?.label ?? blk.type}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBlockVisibility(blk.id);
                        }}
                        className="p-0.5 text-zinc-500 hover:text-white cursor-pointer"
                        title={blk.visible ? 'Gizle' : 'Göster'}
                      >
                        {blk.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 2: SELECTED BLOCK INSPECTOR === */}
        {tab === 'inspector' && (
          <div className="space-y-4">
            {!selectedBlock ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-[12.5px] font-medium text-zinc-300">
                  Düzenlenecek blok seçili değil
                </p>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Sağdaki kart üzerinden herhangi bir alana tıklayarak metnini, rengini ve boşluklarını düzenleyebilirsiniz.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                  <span className="text-[12px] font-semibold text-white truncate">
                    {WIDGET_CATALOG.find((w) => w.type === selectedBlock.type)?.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleBlockVisibility(selectedBlock.id)}
                      title={selectedBlock.visible ? 'Gizle' : 'Göster'}
                      className="h-7 w-7 rounded-md border border-white/[0.08] bg-[#1e1e23] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                    >
                      {selectedBlock.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateBlock(selectedBlock.id)}
                      title="Çoğalt"
                      className="h-7 w-7 rounded-md border border-white/[0.08] bg-[#1e1e23] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBlock(selectedBlock.id)}
                      title="Sil"
                      className="h-7 w-7 rounded-md border border-white/[0.08] bg-[#1e1e23] flex items-center justify-center text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content / Style Sub-tabs */}
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#1b1b20] border border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setInspectorSub('content')}
                    className={`h-7 rounded-md text-[11px] font-medium transition cursor-pointer ${
                      inspectorSub === 'content'
                        ? 'bg-white/12 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    İçerik
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorSub('style')}
                    className={`h-7 rounded-md text-[11px] font-medium transition cursor-pointer ${
                      inspectorSub === 'style'
                        ? 'bg-white/12 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Stil
                  </button>
                </div>

                {inspectorSub === 'content' && (
                  <div className="space-y-3">
                    {selectedBlock.type === 'brand-header' && (
                      <>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Marka Adı</span>
                          <input
                            type="text"
                            value={selectedBlock.props.brandName ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { brandName: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Ağ Adı (SSID)</span>
                          <input
                            type="text"
                            value={selectedBlock.props.networkName ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { networkName: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] font-mono text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="flex items-center justify-between text-[11.5px] text-zinc-300 cursor-pointer pt-1">
                          <span>TR / EN Dil Seçici</span>
                          <input
                            type="checkbox"
                            checked={selectedBlock.props.showLangToggle ?? true}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { showLangToggle: e.target.checked })
                            }
                            className="accent-[#C99A49] w-4 h-4 cursor-pointer"
                          />
                        </label>
                      </>
                    )}

                    {selectedBlock.type === 'holiday-banner' && (
                      <label className="block space-y-1">
                        <span className="text-[10.5px] text-zinc-400">Rozet / Duyuru Metni</span>
                        <input
                          type="text"
                          value={selectedBlock.props.badgeText ?? ''}
                          onChange={(e) =>
                            onUpdateBlockProps(selectedBlock.id, { badgeText: e.target.value })
                          }
                          className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                        />
                      </label>
                    )}

                    {selectedBlock.type === 'heading' && (
                      <>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Üst Etiket</span>
                          <input
                            type="text"
                            value={selectedBlock.props.eyebrow ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { eyebrow: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Başlık</span>
                          <input
                            type="text"
                            value={selectedBlock.props.title ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { title: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Alt Açıklama</span>
                          <textarea
                            rows={3}
                            value={selectedBlock.props.subtitle ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { subtitle: e.target.value })
                            }
                            className="w-full px-2.5 py-2 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[11.5px] text-white outline-none focus:border-[#C99A49] resize-none"
                          />
                        </label>
                      </>
                    )}

                    {selectedBlock.type === 'credentials-form' && (
                      <>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Kullanıcı Adı Etiketi</span>
                          <input
                            type="text"
                            value={selectedBlock.props.usernameLabel ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { usernameLabel: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Şifre Etiketi</span>
                          <input
                            type="text"
                            value={selectedBlock.props.passwordLabel ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { passwordLabel: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="flex items-center justify-between text-[11.5px] text-zinc-300 cursor-pointer pt-1">
                          <span>“Demo doldur” kısayolu</span>
                          <input
                            type="checkbox"
                            checked={selectedBlock.props.showDemoFill ?? true}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { showDemoFill: e.target.checked })
                            }
                            className="accent-[#C99A49] w-4 h-4 cursor-pointer"
                          />
                        </label>
                      </>
                    )}

                    {selectedBlock.type === 'kvkk-consent' && (
                      <>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Sözleşme Başlığı</span>
                          <input
                            type="text"
                            value={selectedBlock.props.kvkkTitle ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { kvkkTitle: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="flex items-center justify-between text-[11.5px] text-zinc-300 cursor-pointer">
                          <span>İYS İsteğe Bağlı Kutusu</span>
                          <input
                            type="checkbox"
                            checked={selectedBlock.props.showIys ?? true}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { showIys: e.target.checked })
                            }
                            className="accent-[#C99A49] w-4 h-4 cursor-pointer"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Aydınlatma Metni</span>
                          <textarea
                            rows={4}
                            value={selectedBlock.props.kvkkBody ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { kvkkBody: e.target.value })
                            }
                            className="w-full px-2.5 py-2 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[11px] text-white outline-none focus:border-[#C99A49] resize-y"
                          />
                        </label>
                      </>
                    )}

                    {selectedBlock.type === 'cta-button' && (
                      <label className="block space-y-1">
                        <span className="text-[10.5px] text-zinc-400">Buton Metni</span>
                        <input
                          type="text"
                          value={selectedBlock.props.buttonText ?? ''}
                          onChange={(e) =>
                            onUpdateBlockProps(selectedBlock.id, { buttonText: e.target.value })
                          }
                          className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                        />
                      </label>
                    )}

                    {selectedBlock.type === 'promo-card' && (
                      <>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Küçük Etiket</span>
                          <input
                            type="text"
                            value={selectedBlock.props.promoLabel ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { promoLabel: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Başlık</span>
                          <input
                            type="text"
                            value={selectedBlock.props.promoTitle ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { promoTitle: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10.5px] text-zinc-400">Açıklama</span>
                          <textarea
                            rows={2}
                            value={selectedBlock.props.promoBody ?? ''}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, { promoBody: e.target.value })
                            }
                            className="w-full px-2.5 py-2 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[11.5px] text-white outline-none focus:border-[#C99A49] resize-none"
                          />
                        </label>
                      </>
                    )}

                    {selectedBlock.type === 'divider' && (
                      <label className="block space-y-1">
                        <span className="text-[10.5px] text-zinc-400">Orta Etiket (isteğe bağlı)</span>
                        <input
                          type="text"
                          value={selectedBlock.props.dividerLabel ?? ''}
                          onChange={(e) =>
                            onUpdateBlockProps(selectedBlock.id, { dividerLabel: e.target.value })
                          }
                          placeholder="Örn: VEYA"
                          className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                        />
                      </label>
                    )}

                    {selectedBlock.type === 'spacer' && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10.5px] text-zinc-400">
                          <span>Boşluk Yüksekliği</span>
                          <span className="font-mono text-white">{selectedBlock.props.spacerHeight ?? 16}px</span>
                        </div>
                        <input
                          type="range"
                          min={4}
                          max={64}
                          value={selectedBlock.props.spacerHeight ?? 16}
                          onChange={(e) =>
                            onUpdateBlockProps(selectedBlock.id, { spacerHeight: Number(e.target.value) })
                          }
                          className="cb-slider w-full"
                        />
                      </div>
                    )}

                    {selectedBlock.type === 'trust-footer' && (
                      <label className="block space-y-1">
                        <span className="text-[10.5px] text-zinc-400">Alt Bilgi Metni</span>
                        <input
                          type="text"
                          value={selectedBlock.props.footerText ?? ''}
                          onChange={(e) =>
                            onUpdateBlockProps(selectedBlock.id, { footerText: e.target.value })
                          }
                          className="w-full h-8 px-2.5 rounded-md border border-white/[0.1] bg-[#1e1e23] text-[12px] text-white outline-none focus:border-[#C99A49]"
                        />
                      </label>
                    )}
                  </div>
                )}

                {inspectorSub === 'style' && (
                  <div className="space-y-3.5">
                    {['heading', 'holiday-banner', 'promo-card', 'trust-footer'].includes(
                      selectedBlock.type
                    ) && renderAlignment(selectedBlock)}

                    {selectedBlock.type === 'heading' && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10.5px] text-zinc-400">
                          <span>Başlık Boyutu</span>
                          <span className="font-mono text-white">{selectedBlock.props.titleSize ?? 31}px</span>
                        </div>
                        <input
                          type="range"
                          min={22}
                          max={42}
                          value={selectedBlock.props.titleSize ?? 31}
                          onChange={(e) =>
                            onUpdateBlockProps(selectedBlock.id, { titleSize: Number(e.target.value) })
                          }
                          className="cb-slider w-full"
                        />
                      </div>
                    )}

                    {selectedBlock.type === 'cta-button' && (
                      <>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10.5px] text-zinc-400">
                            <span>Buton Köşe Yuvarlaklığı</span>
                            <span className="font-mono text-white">
                              {selectedBlock.props.buttonRadius ?? 16}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min={4}
                            max={28}
                            value={selectedBlock.props.buttonRadius ?? 16}
                            onChange={(e) =>
                              onUpdateBlockProps(selectedBlock.id, {
                                buttonRadius: Number(e.target.value),
                              })
                            }
                            className="cb-slider w-full"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10.5px] text-zinc-400">Özel Buton Rengi</span>
                          <div className="flex items-center gap-1.5">
                            {ACCENT_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() =>
                                  onUpdateBlockProps(selectedBlock.id, { customBgColor: hex })
                                }
                                className="w-6 h-6 rounded-full border border-white/25 cursor-pointer"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBlockProps(selectedBlock.id, { customBgColor: '' })
                              }
                              className="text-[10px] text-zinc-400 hover:text-white underline ml-1 cursor-pointer"
                            >
                              Oto
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10.5px] text-zinc-400">
                        <span>Dikey Boşluk (Padding)</span>
                        <span className="font-mono text-white">
                          {selectedBlock.props.paddingY ?? 4}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={24}
                        value={selectedBlock.props.paddingY ?? 4}
                        onChange={(e) =>
                          onUpdateBlockProps(selectedBlock.id, {
                            paddingY: Number(e.target.value),
                          })
                        }
                        className="cb-slider w-full"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* === TAB 3: PAGE STYLE & TURKEY HOLIDAY CALENDAR === */}
        {tab === 'page' && (
          <div className="space-y-4">
            {/* Atmosphere Switch */}
            <section className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Atmosfer
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePage({
                      atmosphere: 'day',
                      backgroundUrl: '/backgrounds/bg-luxury-hotel.jpg',
                      customBackgroundUrl: '',
                      accentColor: '#141311',
                      overlayOpacity: 28,
                    })
                  }
                  className={`h-9 rounded-lg border text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
                    page.atmosphere === 'day'
                      ? 'border-[#C99A49] bg-[#C99A49]/15 text-white'
                      : 'border-white/[0.08] bg-[#1c1c21] text-zinc-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Gün Işığı
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePage({
                      atmosphere: 'night',
                      backgroundUrl: '/backgrounds/bg-sdwan-obsidian.jpg',
                      customBackgroundUrl: '',
                      accentColor: '#FAF9F6',
                      overlayOpacity: 48,
                    })
                  }
                  className={`h-9 rounded-lg border text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
                    page.atmosphere === 'night'
                      ? 'border-[#C99A49] bg-[#C99A49]/15 text-white'
                      : 'border-white/[0.08] bg-[#1c1c21] text-zinc-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> Gece
                </button>
              </div>
            </section>

            {/* Background Gallery */}
            <section className="space-y-2 pt-3 border-t border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Arka Plan Görseli
                </span>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-[10.5px] text-[#E6C580] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3" /> Yükle
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {BACKGROUND_OPTIONS.map((bg) => {
                  const active = !page.customBackgroundUrl && page.backgroundUrl === bg.url;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onUpdatePage({ backgroundUrl: bg.url, customBackgroundUrl: '' })}
                      className={`relative h-14 rounded-md overflow-hidden border cursor-pointer ${
                        active ? 'border-[#C99A49] ring-1 ring-[#C99A49]' : 'border-white/[0.1]'
                      }`}
                    >
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url("${bg.url}")` }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                      <span className="absolute bottom-1 left-1 right-1 text-[9px] text-white truncate text-left">
                        {bg.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Font Pair & Card Geometry */}
            <section className="space-y-2.5 pt-3 border-t border-white/[0.08]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Tipografi & Kart
              </div>
              <div className="grid grid-cols-3 gap-1">
                {([
                  { id: 'editorial', label: 'Editöryal' },
                  { id: 'modern', label: 'Modern' },
                  { id: 'geometric', label: 'Teknik' },
                ] as Array<{ id: FontPair; label: string }>).map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => onUpdatePage({ fontPair: fp.id })}
                    className={`h-7 rounded-md border text-[10.5px] font-medium cursor-pointer ${
                      page.fontPair === fp.id
                        ? 'border-[#C99A49] bg-[#C99A49]/15 text-white'
                        : 'border-white/[0.08] bg-[#1c1c21] text-zinc-400'
                    }`}
                  >
                    {fp.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10.5px] text-zinc-400">
                  <span>Kart Genişliği</span>
                  <span className="font-mono text-white">{page.cardWidth}px</span>
                </div>
                <input
                  type="range"
                  min={380}
                  max={520}
                  value={page.cardWidth}
                  onChange={(e) => onUpdatePage({ cardWidth: Number(e.target.value) })}
                  className="cb-slider w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10.5px] text-zinc-400">
                  <span>Köşe Yuvarlaklığı</span>
                  <span className="font-mono text-white">{page.cardRadius}px</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={36}
                  value={page.cardRadius}
                  onChange={(e) => onUpdatePage({ cardRadius: Number(e.target.value) })}
                  className="cb-slider w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10.5px] text-zinc-400">
                  <span>Karartma</span>
                  <span className="font-mono text-white">%{page.overlayOpacity}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={75}
                  value={page.overlayOpacity}
                  onChange={(e) => onUpdatePage({ overlayOpacity: Number(e.target.value) })}
                  className="cb-slider w-full"
                />
              </div>
            </section>

            {/* Turkey Holiday Calendar */}
            <section className="space-y-2 pt-3 border-t border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Özel Gün Takvimi (TR)
                </span>
                <input
                  type="checkbox"
                  checked={page.calendarEnabled}
                  onChange={(e) => onUpdatePage({ calendarEnabled: e.target.checked })}
                  className="accent-[#C99A49] w-4 h-4 cursor-pointer"
                />
              </div>
              <div className="space-y-1.5">
                {page.holidayRules.map((rule) => {
                  const active = simulatedDate >= rule.startDate && simulatedDate <= rule.endDate;
                  return (
                    <div
                      key={rule.id}
                      className={`p-2 rounded-lg border flex items-center justify-between gap-2 transition ${
                        active
                          ? 'border-[#C99A49] bg-[#C99A49]/12'
                          : 'border-white/[0.07] bg-[#1c1c21]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={(e) =>
                            onUpdateHoliday(rule.id, { enabled: e.target.checked })
                          }
                          className="accent-[#C99A49] cursor-pointer shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-white truncate">
                            {rule.shortName}
                          </div>
                          <div className="text-[9.5px] font-mono text-zinc-500">
                            {rule.startDate}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeDate(rule.startDate)}
                        className="px-2 py-1 rounded text-[10px] font-medium bg-white/[0.08] hover:bg-white/[0.15] text-zinc-200 cursor-pointer shrink-0"
                      >
                        Önizle
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </aside>
  );
}
