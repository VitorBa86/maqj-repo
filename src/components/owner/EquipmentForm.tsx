import { cloneElement, useId, useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { ArrowLeft, Camera, X } from 'lucide-react';
import { categories } from '../../data/mockData';
import { editEquipment } from './data';
import type { Equipment, SaveFleet } from './data';

const states = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const PHOTO_LIMIT = 6;
const latestModelYear = new Date().getFullYear() + 1;

async function readPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024) {
    throw new Error('Escolha fotos JPG, PNG ou WebP de até 12 MB cada.');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error();
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    throw new Error('Não foi possível abrir esta foto. Escolha outra imagem.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function Field({ label, children, wide }: { label: string; children: ReactElement<{ id?: string }>; wide?: boolean }) {
  const id = useId();
  return <div className={'ow-field' + (wide ? ' ow-wide' : '')}><label htmlFor={id}>{label}</label>{cloneElement(children, { id })}</div>;
}

export default function EquipmentForm({ initial, editing, save, close }: {
  initial: Equipment; editing: boolean; save: SaveFleet; close: () => void;
}) {
  const [category, setCategory] = useState(initial.category || 'Tratores');
  const [photos, setPhotos] = useState(initial.photos);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  async function attach(files: File[]) {
    if (!files.length) return;
    setError('');
    if (files.length + photos.length > PHOTO_LIMIT) {
      setError('Use até seis fotos por equipamento.');
      return;
    }
    setWorking(true);
    try {
      const next: string[] = [];
      for (const file of files) next.push(await readPhoto(file));
      setPhotos(p => [...p, ...next]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setWorking(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    if (!photos.length) { setError('Adicione pelo menos uma foto do equipamento.'); return; }
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? '').trim();
    if (['name', 'city', 'brand', 'model', 'description'].some(key => !get(key))) {
      setError('Preencha a identificação, a descrição e a cidade do equipamento.'); return;
    }
    const item: Equipment = {
      ...initial, name: get('name'), brand: get('brand'), model: get('model'), category,
      year: get('year'), hours: get('hours'), power: get('power'), description: get('description'),
      includes: get('includes'), city: get('city'), state: get('state'), rate: Number(get('rate')),
      minDays: Number(get('minDays')), delivery: get('delivery'), operator: get('operator'), photos,
    };
    setError('');
    setWorking(true);
    const ok = await save(fleet => editing
      ? editEquipment(fleet, item.id, current => {
        if (current.revision !== initial.revision) throw new Error('Este cadastro mudou em outra aba. Reabra o equipamento para editar a versão atual.');
        return { ...item, revision: (current.revision ?? 0) + 1, periods: current.periods };
      })
      : [...fleet, item], 'Equipamento salvo.');
    setWorking(false);
    if (ok) close();
  }
  return <section>
    <button className="ow-link" onClick={close}><ArrowLeft size={16}/> Meus equipamentos</button>
    <h2 className="ow-title">{editing ? 'Editar equipamento' : 'Novo equipamento'}</h2>
    <form className="ow-form ow-card" onSubmit={submit}>
      <fieldset><legend>Fotos do equipamento</legend>
        <p>Inclua de 1 a 6 fotos. A primeira será a capa.</p>
        <div className="ow-photos">{photos.map((src, i) => <div key={i} className="ow-photo">
          <img src={src} alt={`Foto ${i + 1} do equipamento`}/>
          <button type="button" aria-label={`Remover foto ${i + 1}`} disabled={working}
            onClick={() => setPhotos(photos.filter((_, j) => i !== j))}><X size={15}/></button>
          {i === 0 && <small>Capa</small>}
        </div>)}
        {photos.length < PHOTO_LIMIT && <label className="ow-upload"><Camera size={22}/>{working ? 'Aguarde…' : 'Adicionar fotos'}
          <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Adicionar fotos" multiple disabled={working}
            onChange={e => { const files = Array.from(e.target.files ?? []); e.target.value = ''; void attach(files); }}/>
        </label>}</div>
        <p>JPG, PNG ou WebP · Até 12 MB por foto</p>
      </fieldset>
      <fieldset><legend>Identificação e ficha técnica</legend><div className="ow-fields">
        <Field label="Nome do equipamento" wide><input required name="name" maxLength={90} defaultValue={initial.name} placeholder="Ex. Trator John Deere 5078E"/></Field>
        <Field label="Categoria"><select value={category} onChange={e => setCategory(e.target.value as typeof category)}>{categories.filter(c => c !== 'Todos').map(c => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Ano de fabricação"><input type="number" name="year" required min="1900" max={latestModelYear} defaultValue={initial.year}/></Field>
        <Field label="Marca"><input name="brand" required maxLength={70} defaultValue={initial.brand}/></Field>
        <Field label="Modelo"><input name="model" required maxLength={70} defaultValue={initial.model}/></Field>
        {category !== 'Implementos' && <>
          <Field label={category === 'Tratores' ? 'Potência (cv)' : 'Potência (cv, opcional)'}><input name="power" type="number" min="0.1" step="0.1" required={category === 'Tratores'} defaultValue={initial.power}/></Field>
          <Field label="Horímetro (h, opcional)"><input name="hours" type="number" min="0" step="0.1" defaultValue={initial.hours}/></Field>
        </>}
        <Field label="Descrição e estado de conservação" wide><textarea name="description" required maxLength={2500} rows={3} defaultValue={initial.description} placeholder="Descreva os serviços indicados e as condições de uso."/></Field>
        <Field label="Implementos e acessórios inclusos (opcional)" wide><input name="includes" maxLength={350} defaultValue={initial.includes}/></Field>
      </div></fieldset>
      <fieldset><legend>Local e condições de aluguel</legend><div className="ow-fields">
        <Field label="Cidade de retirada"><input name="city" required maxLength={100} defaultValue={initial.city}/></Field>
        <Field label="Estado"><select name="state" required defaultValue={initial.state}><option value="">Selecione a UF</option>{states.map(s => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Valor da diária (R$)"><input name="rate" required type="number" min="0.01" max="9999999" step="0.01" defaultValue={initial.rate || ''}/></Field>
        <Field label="Período mínimo (dias)"><input name="minDays" required type="number" min="1" max="365" defaultValue={initial.minDays}/></Field>
        <Field label="Transporte"><select name="delivery" defaultValue={initial.delivery}><option>Retirada no local</option><option>Entrega disponível</option></select></Field>
        <Field label="Operação"><select name="operator" defaultValue={initial.operator}><option>Sem operador</option><option>Operador incluso na diária</option><option>Operador opcional sob consulta</option></select></Field>
      </div></fieldset>
      {error && <p role="alert" className="ow-error">{error}</p>}
      <div className="ow-actions"><button type="button" className="btn btn-neutral" onClick={close}>Cancelar</button>
        <button disabled={working} className="btn btn-primary">Salvar equipamento</button></div>
    </form>
  </section>;
}
