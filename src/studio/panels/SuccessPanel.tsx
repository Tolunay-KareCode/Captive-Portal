import { useState } from 'react';
import { Ban, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { newId, setText } from '../../captive/localized';
import { stockText } from '../../captive/i18n';
import { createBlock, insertBlock, SOCIAL_NETWORKS, SUCCESS_BLOCKS, SUCCESS_TEMPLATES, successBlock } from '../../captive/success';
import { CELEBRATIONS } from '../../captive/celebrations';
import type { CelebrationConfig, LinkItem, SuccessBlock, SuccessConfig } from '../../captive/types';
import type { StudioTab } from '../../types/portal';
import { Celebration } from '../../components/portal/guest/Celebration';
import { StudioSwitch } from '../../components/ui/Controls';
import { MethodIcon } from '../../components/ui/icons';
import { useStudio } from '../StudioContext';
import { Card, ContentLangSelect, Dialog, Group, IconBox, ImageField, LocalizedField, Note, NumberField, orderBy, Segmented, SelectField, Sides, SortableList, SwitchItem, TextField, Tiles } from '../ui';

const ICONS: Array<{ value: SuccessConfig['icon']; label: string }> = [
  { value: 'check', label: 'Onay işareti' }, { value: 'wifi', label: 'Wi-Fi' }, { value: 'heart', label: 'Kalp' }, { value: 'party', label: 'Kutlama' }, { value: 'logo', label: 'Logonuz' }, { value: 'none', label: 'İkon yok' },
];
const ICON_MOTIONS: Array<{ value: SuccessConfig['iconMotion']; label: string }> = [
  { value: 'pop', label: 'Zıplayarak gelsin' }, { value: 'draw', label: 'Çizilerek belirsin' }, { value: 'pulse', label: 'Halka halka yayılsın' }, { value: 'none', label: 'Hareketsiz' },
];
const READY: Partial<Record<SuccessBlock['type'], { title: string; text?: string }>> = { hero: { title: 'connectedTitle', text: 'connectedText' }, button: { title: 'goOnline' } };

function LinksEditor({ block, onChange }: { block: SuccessBlock; onChange: (links: LinkItem[]) => void }) {
  const { contentLang } = useStudio();
  const { links } = block;
  const change = (id: string, patch: Partial<LinkItem>) => onChange(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const missing = SOCIAL_NETWORKS.filter((n) => !links.some((l) => l.url.includes(n.host)));
  return (
    <Group label="Bağlantılar">
      <div className="ks-col" style={{ gap: 8 }}>
        {links.map((link, i) => (
          <span key={link.id} className="ks-row" style={{ flexWrap: 'nowrap' }}>
            <input className="ks-input" style={{ flex: 2 }} aria-label={`${i + 1}. bağlantı adı`} placeholder={link.label.tr || 'Ad'} value={link.label[contentLang] ?? ''} onChange={(e) => change(link.id, { label: setText(link.label, contentLang, e.target.value) })} />
            <input className="ks-input" style={{ flex: 3 }} type="url" aria-label={`${i + 1}. bağlantı adresi`} placeholder="https://" value={link.url} onChange={(e) => change(link.id, { url: e.target.value })} />
            <button type="button" className="ks-ib ks-ib--danger" aria-label={`${i + 1}. bağlantıyı sil`} onClick={() => onChange(links.filter((l) => l.id !== link.id))}><X size={15} /></button>
          </span>
        ))}
        {block.type === 'social' ? (
          <div className="ks-checks">
            {missing.map((n) => <button key={n.host} type="button" className="ks-check" onClick={() => onChange([...links, { id: newId(), label: { tr: n.label }, url: `https://${n.host}/` }])}><Plus size={13} />{n.label}</button>)}
          </div>
        ) : <button type="button" className="ks-btn ks-btn--dashed ks-btn--small" onClick={() => onChange([...links, { id: newId(), label: {}, url: '' }])}><Plus size={14} /> Bağlantı ekle</button>}
      </div>
    </Group>
  );
}

function BlockEditor({ block, onChange }: { block: SuccessBlock; onChange: (patch: Partial<SuccessBlock>) => void }) {
  const { config, updateSection, openTab, contentLang } = useStudio();
  const definition = successBlock(block.type);
  const ready = READY[block.type];
  const setOption = (key: string, value: string | boolean) => onChange({ options: { ...block.options, [key]: value } });
  const tab = LINKED_TABS[block.type];
  return (
    <>
      {block.type === 'hero' && (
        <div className="ks-two">
          <SelectField label="İkon" value={config.success.icon} choices={ICONS} onChange={(icon) => updateSection('success', { icon })} />
          <SelectField label="İkon hareketi" value={config.success.iconMotion} choices={ICON_MOTIONS} onChange={(iconMotion) => updateSection('success', { iconMotion })} />
        </div>
      )}
      {definition.edits.includes('title') && <LocalizedField label={block.type === 'button' ? 'Düğme yazısı' : 'Başlık'} value={block.title} ready={ready ? stockText(contentLang, ready.title) : ''} onChange={(title) => onChange({ title })} />}
      {definition.edits.includes('text') && <LocalizedField label={definition.textLabel ?? 'Yazı'} rows={block.type === 'letter' ? 6 : 2} value={block.text} ready={ready?.text ? stockText(contentLang, ready.text) : ''} onChange={(text) => onChange({ text })} />}
      {definition.edits.includes('image') && <ImageField label={block.type === 'letter' ? 'Fotoğraf' : 'Görsel'} value={block.imageUrl} onChange={(imageUrl) => onChange({ imageUrl })} />}
      {definition.edits.includes('url') && <TextField label={definition.urlLabel ?? 'Adres'} type="url" value={block.url} placeholder="https://" onChange={(url) => onChange({ url })} />}
      {definition.edits.includes('links') && <LinksEditor block={block} onChange={(links) => onChange({ links })} />}
      {definition.options.some((o) => o.kind === 'switch') && (
        <div className="ks-checks">
          {definition.options.filter((o) => o.kind === 'switch').map((o) => (
            <label key={o.key} className="ks-check"><input type="checkbox" className="np-check" checked={Boolean(block.options[o.key])} onChange={(e) => setOption(o.key, e.target.checked)} />{o.label}</label>
          ))}
        </div>
      )}
      {definition.options.filter((o) => o.kind === 'text').map((o) => <TextField key={o.key} label={o.label} value={String(block.options[o.key] ?? '')} placeholder={o.placeholder} onChange={(value) => setOption(o.key, value)} />)}
      {tab && <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => openTab(tab.tab)}>{tab.label} <ExternalLink size={13} /></button>}
    </>
  );
}

const LINKED_TABS: Partial<Record<SuccessBlock['type'], { tab: StudioTab; label: string }>> = {
  campaign: { tab: 'campaigns', label: 'Kampanyaları düzenle' }, survey: { tab: 'surveys', label: 'Anketleri düzenle' }, session: { tab: 'network', label: 'Hız profilini düzenle' },
};

/** Her kutu, seçilen renk ve yoğunlukla kutlamanın küçük canlı örneğini oynatır. */
function CelebrationCard() {
  const { config, updateSection, show } = useStudio();
  const { celebration } = config.success;
  const change = (patch: Partial<CelebrationConfig>) => {
    updateSection('success', { celebration: { ...celebration, ...patch } });
    show('success');
  };
  return (
    <Card title="Kutlama" hint="Misafir bağlanınca ekranın önünde oynar">
      <div className="ks-tiles" role="radiogroup" aria-label="Kutlama" style={{ ['--ks-tile' as string]: '112px' }}>
        {CELEBRATIONS.map(({ id, label }) => (
          <button key={id} type="button" role="radio" aria-checked={celebration.effect === id} className="ks-scene" onClick={() => change({ effect: id })}>
            <span>{id === 'none' ? <Ban size={20} /> : <Celebration effect={id} palette={celebration.palette} amount="light" loop accent={config.accentColor} zoom={1.25} />}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </div>
      {celebration.effect !== 'none' && (
        <>
          <div className="ks-two">
            <Group label="Renkler"><Segmented label="Kutlama renkleri" fill value={celebration.palette} choices={[{ value: 'mixed', label: 'Kendi renkleri' }, { value: 'brand', label: 'Ana renginiz' }]} onChange={(palette) => change({ palette })} /></Group>
            <Group label="Yoğunluk"><Segmented label="Yoğunluk" fill value={celebration.amount} choices={[{ value: 'light', label: 'Az' }, { value: 'normal', label: 'Orta' }, { value: 'heavy', label: 'Bol' }]} onChange={(amount) => change({ amount })} /></Group>
          </div>
          <SwitchItem label="Sürekli oynasın" hint="Kapalıysa birkaç saniye sonra biter" checked={celebration.loop} onChange={(loop) => change({ loop })} />
        </>
      )}
      <Note>10 Kasım gibi anma günlerinde kutlama kendiliğinden kapanır.</Note>
    </Card>
  );
}

export function SuccessPanel() {
  const { config, updateSection, updateWithUndo } = useStudio();
  const { success } = config;
  const { blocks } = success;
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const setBlocks = (next: SuccessBlock[]) => updateSection('success', { blocks: next });
  const change = (id: string, patch: Partial<SuccessBlock>) => setBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const available = SUCCESS_BLOCKS.filter((d) => !d.single || !blocks.some((b) => b.type === d.type));

  return (
    <Sides
      left={<><Card title="Ekrandaki bölümler" hint="Sürükleyip sıralayın, açıp düzenleyin" aside={<ContentLangSelect />}>
        <SortableList
          onOrder={(ids) => setBlocks(orderBy(blocks, ids))}
          items={blocks.map((block) => {
            const definition = successBlock(block.type);
            return {
              id: block.id, icon: <IconBox><MethodIcon name={definition.icon} /></IconBox>, title: definition.label, hint: block.title.tr || definition.hint, off: !block.enabled,
              open: openId === block.id, onClick: () => setOpenId(openId === block.id ? null : block.id),
              actions: (
                <>
                  <StudioSwitch checked={block.enabled} onChange={(enabled) => change(block.id, { enabled })} ariaLabel={`${definition.label} açık`} />
                  <button type="button" className="ks-ib ks-ib--danger" aria-label={`${definition.label} bölümünü sil`} title="Sil" onClick={() => updateWithUndo({ success: { ...success, blocks: blocks.filter((b) => b.id !== block.id) } }, `${definition.label} silindi`)}><Trash2 size={15} /></button>
                </>
              ),
              body: <BlockEditor block={block} onChange={(patch) => change(block.id, patch)} />,
            };
          })}
        />
        <button type="button" className="ks-btn ks-btn--dashed" onClick={() => setAdding(true)}><Plus size={15} /> Bölüm ekle</button>
      </Card>
        <Card title="Bağlandıktan sonra">
          <Tiles
            label="Yönlendirme" value={success.redirectMode} min={130} onChange={(redirectMode) => updateSection('success', { redirectMode })}
            choices={[{ value: 'button', label: 'Düğmeyle', hint: 'Misafir basınca gider' }, { value: 'auto', label: 'Kendiliğinden', hint: 'Geri sayımla gider' }, { value: 'none', label: 'Yok', hint: 'Bu ekranda kalır' }]}
          />
          {success.redirectMode !== 'none' && <TextField label="Gidilecek adres" type="url" value={success.redirectUrl} placeholder="https://firma.com" onChange={(redirectUrl) => updateSection('success', { redirectUrl })} />}
          {success.redirectMode !== 'none' && <SwitchItem label="Açmak istediği sayfaya gönder" hint="Misafir bağlanmadan önce bir adres açtıysa" checked={success.keepOriginalUrl} onChange={(keepOriginalUrl) => updateSection('success', { keepOriginalUrl })} />}
          {success.redirectMode === 'auto' && <NumberField label="Kaç saniye sonra?" value={success.redirectSeconds} min={0} max={60} unit="sn" onChange={(redirectSeconds) => updateSection('success', { redirectSeconds })} />}
        </Card>
      </>}
      right={<>
        <CelebrationCard />
        <Card title="Hazır düzenler" hint="Bölümlerin yerine geçer, geri alabilirsiniz">
          <div className="ks-tiles" style={{ ['--ks-tile' as string]: '130px' }}>
            {SUCCESS_TEMPLATES.map((t) => (
              <button key={t.id} type="button" className="ks-tile" onClick={() => updateWithUndo({ success: { ...success, blocks: t.blocks() } }, `${t.label} düzeni uygulandı`)}><strong>{t.label}</strong><small>{t.hint}</small></button>
            ))}
          </div>
        </Card>
      {adding && (
        <Dialog title="Bölüm ekle" width={720} onClose={() => setAdding(false)}>
          <div className="ks-tiles">
            {available.map((d) => (
              <button key={d.type} type="button" className="ks-tile" onClick={() => { const block = createBlock(d.type); setBlocks(insertBlock(blocks, block)); setOpenId(block.id); setAdding(false); }}>
                <span className="ks-icon"><MethodIcon name={d.icon} /></span><strong>{d.label}</strong><small>{d.hint}</small>
              </button>
            ))}
          </div>
        </Dialog>
      )}
      </>}
    />
  );
}
