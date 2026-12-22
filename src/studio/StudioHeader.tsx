import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ChevronsUpDown, Copy, Download, MapPin, Moon, MoreHorizontal, Plus, RotateCcw, Search, Send, Sun } from 'lucide-react';
import type { Finding } from '../captive/diagnostics';
import { enabledMethods } from '../captive/flow';
import { methodDefinition } from '../captive/methods';
import { Popup } from '../components/ui/Popup';
import { findTheme } from '../data/themes';
import type { StudioTab } from '../types/portal';
import { CaptiveMark } from './CaptiveMark';
import { KarecodeLogo } from './KarecodeLogo';
import { useStudio } from './StudioContext';
import { TABS } from './tabs';

function Fact({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return <button type="button" className="ks-fact" onClick={onClick}><small>{label}</small><strong>{value}</strong></button>;
}

interface StudioHeaderProps {
  tab: StudioTab;
  findings: Finding[];
  isDraft: boolean;
  dark: boolean;
  onToggleDark: () => void;
  onSearch: () => void;
  onExport: () => void;
  onReset: () => void;
  onCopy: () => void;
  onPublish: () => void;
}

export function StudioHeader({ tab, findings, isDraft, dark, onToggleDark, onSearch, onExport, onReset, onCopy, onPublish }: StudioHeaderProps) {
  const { captive, captives, usedBy, selectCaptive, newCaptive, config, openTab } = useStudio();
  const errors = findings.filter((f) => f.level === 'error').length;
  const methods = enabledMethods(config);
  const [profile] = config.access.profiles;
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    tabsRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [tab]);

  const menu: Array<[string, typeof Copy, () => void]> = [
    ['Başka captive’e kopyala', Copy, onCopy], ['Ayarları indir (JSON)', Download, onExport], ['Bu captive’i sıfırla', RotateCcw, onReset],
  ];

  return (
    <header className="ks-top">
      <div className="ks-top-row">
        <div className="ks-brand"><KarecodeLogo /><span><strong>KareCode</strong><small>Captive Portal</small></span></div>
        <Popup label={`Captive değiştir, şu an ${captive.name}`} width={340} className="ks-site" trigger={
          <><CaptiveMark config={captive.config} /><span><strong>{captive.name}</strong><small>{usedBy(captive.id).length} lokasyonda</small></span><ChevronsUpDown size={16} /></>
        }>
          {(close) => (
            <>
              {captives.map((c, i) => (
                <button key={c.id} type="button" className="ks-menu ks-menu--site" aria-current={c.id === captive.id || undefined} onClick={() => { selectCaptive(c.id); close(); }}>
                  <CaptiveMark config={c.config} /><span><strong>{c.name}</strong><small>{usedBy(c.id).length} lokasyon{i === 0 && ', varsayılan'}</small></span>
                </button>
              ))}
              <div className="ks-menu-foot">
                <button type="button" className="ks-menu" onClick={() => { close(); newCaptive(); }}><Plus size={15} /><span>Yeni captive</span></button>
                <button type="button" className="ks-menu" onClick={() => { close(); openTab('sites'); }}><MapPin size={15} /><span>Lokasyonlara ata</span></button>
              </div>
            </>
          )}
        </Popup>
        <button type="button" className="ks-state" data-tone={errors ? 'red' : isDraft ? 'amber' : 'green'} onClick={() => openTab('overview')}>
          {errors ? `${errors} eksik var` : isDraft ? 'Yayınlanmadı' : 'Güncel'}
        </button>
        <div className="ks-facts">
          <Fact label="Giriş yöntemi" value={methods.length === 1 ? methodDefinition(methods[0].id).label : methods.length ? `${methods.length} yöntem` : 'Seçilmedi'} onClick={() => openTab('login')} />
          <Fact label="Tema" value={findTheme(config.presetId).name} onClick={() => openTab('design')} />
          <Fact label="Hız" value={profile.downMbps ? `${profile.downMbps} Mbps` : 'Sınırsız'} onClick={() => openTab('network')} />
        </div>
        <div className="ks-top-actions">
          <button type="button" className="ks-search" aria-label="Ayar ara" onClick={onSearch}><Search size={15} /><span>Ayar ara</span><kbd>⌘K</kbd></button>
          <button type="button" className="ks-ib ks-ib--line" aria-label={dark ? 'Açık görünüme geç' : 'Koyu görünüme geç'} title={dark ? 'Açık görünüm' : 'Koyu görünüm'} onClick={onToggleDark}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
          <Popup label="Diğer işlemler" align="end" width={248} className="ks-ib ks-ib--line" trigger={<MoreHorizontal size={16} />}>
            {(close) => menu.map(([label, Icon, run]) => <button key={label} type="button" className="ks-menu" onClick={() => { close(); run(); }}><Icon size={15} /><span>{label}</span></button>)}
          </Popup>
          <button type="button" className="ks-btn ks-btn--brand" onClick={onPublish}><Send size={15} /> Yayınla</button>
        </div>
      </div>
      <motion.nav layoutScroll className="ks-tabs" role="tablist" aria-label="Ayarlar" ref={tabsRef}>
        {TABS.map(({ id, label }) => {
          const level = findings.find((f) => f.tab === id)?.level;
          return (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className="ks-tab" onClick={() => openTab(id)}>
              {tab === id && <motion.span layoutId="ks-tab-pill" className="ks-tab-pill" transition={{ type: 'spring', stiffness: 520, damping: 42 }} />}
              <span>{label}</span>{level && <i data-level={level} title={level === 'error' ? 'Eksik var' : 'Öneri var'} />}
            </button>
          );
        })}
      </motion.nav>
    </header>
  );
}
