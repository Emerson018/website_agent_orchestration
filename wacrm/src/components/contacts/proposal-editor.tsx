'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MASTER_PROMPT_TYPES, requestedPromptKeys, type MasterPromptKey } from '@/lib/contacts/master-prompts';

export interface ProposalEditorProps {
  /** Tipos de Projeto do contato, como gravados ("Site", "Agenda", "Dashboard"). */
  tiposProjeto: string[];
  /** Profissionais da Agenda no Orçamento atual (1 quando não há). */
  profissionais: number;
  /** Grava a proposta; o backend recalcula o Orçamento e recusa o que não tem preço. */
  onSave: (tipos: MasterPromptKey[], profissionais: number) => Promise<void>;
}

/**
 * O que o cliente quer e, depois da proposta, o que ele fechou: o operador ajusta os Tipos de Projeto
 * (o Dashboard só com a Agenda) e o número de profissionais da Agenda. Substitui a escolha do formulário.
 */
export function ProposalEditor({ tiposProjeto, profissionais, onSave }: ProposalEditorProps) {
  const [editing, setEditing] = useState(false);
  const [tipos, setTipos] = useState<MasterPromptKey[]>([]);
  const [profissionaisTexto, setProfissionaisTexto] = useState('1');
  const [saving, setSaving] = useState(false);

  const open = () => {
    setTipos(requestedPromptKeys(tiposProjeto));
    setProfissionaisTexto(String(profissionais));
    setEditing(true);
  };
  const toggle = (key: MasterPromptKey) =>
    setTipos((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const comAgenda = tipos.includes('agenda');
  const profissionaisNumero = Number(profissionaisTexto);
  const problema =
    tipos.length === 0
      ? 'Escolha pelo menos um tipo.'
      : tipos.includes('dashboard') && !comAgenda
        ? 'O Dashboard só é vendido junto com a Agenda.'
        : comAgenda && (!Number.isInteger(profissionaisNumero) || profissionaisNumero < 1)
          ? 'O número de profissionais deve ser um número inteiro a partir de 1.'
          : '';

  async function save() {
    setSaving(true);
    try {
      await onSave(tipos, comAgenda ? profissionaisNumero : 1);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <span>Quer:</span>
        {tiposProjeto.length === 0 && <span>nada escolhido</span>}
        {tiposProjeto.map((type) => (
          <Badge key={type} variant="secondary" className="text-xs">
            {type}
          </Badge>
        ))}
        <Button size="sm" variant="ghost" className="h-6 gap-1 px-2 text-xs" onClick={open}>
          <Pencil className="size-3" />
          Ajustar proposta
        </Button>
      </div>
    );
  }

  return (
    <fieldset className="max-w-sm space-y-3 rounded-lg border border-border p-3 text-xs">
      <legend className="px-1 font-medium text-foreground">O que o cliente fechou</legend>
      <div className="flex flex-wrap gap-3">
        {MASTER_PROMPT_TYPES.map(({ key, label }) => (
          <label key={key} className="flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" checked={tipos.includes(key)} onChange={() => toggle(key)} className="size-3.5 accent-primary" />
            {label}
          </label>
        ))}
      </div>
      {comAgenda && (
        <label className="flex items-center gap-2">
          Profissionais na Agenda
          <input
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={profissionaisTexto}
            onChange={(e) => setProfissionaisTexto(e.target.value)}
            className="h-7 w-16 rounded-md border border-border bg-background px-2 text-foreground focus:border-primary focus:outline-none"
          />
        </label>
      )}
      {problema && (
        <p role="alert" className="text-destructive">
          {problema}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={saving} onClick={() => setEditing(false)}>
          Cancelar
        </Button>
        <Button size="sm" className="h-7 text-xs" disabled={saving || Boolean(problema)} onClick={save}>
          {saving ? 'Salvando...' : 'Salvar proposta'}
        </Button>
      </div>
    </fieldset>
  );
}
