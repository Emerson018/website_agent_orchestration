import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeSupabase } from './test_support/fake_supabase.mjs';

// Um servidor para o arquivo todo: cada teste troca só o Supabase falso
let server;
let setSupabaseClientForTests;
before(async () => {
  process.env.PORT = '5107';
  process.env.SUPABASE_URL = 'https://placeholder.supabase.co';
  ({ server, setSupabaseClientForTests } = await import('./server.js'));
  await new Promise((r) => setTimeout(r, 300));
});
after(async () => {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
});

const put = (id, body) =>
  fetch(`http://localhost:5107/api/leads/${id}/proposal`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

test('PUT /api/leads/:id/proposal records what the client closed and recomputes the Orçamento', async () => {
  const fake = createFakeSupabase({
    contacts: [
      {
        id: 'c-1',
        company: 'Barbearia Navalha',
        additional_data: {
          tipos_projeto: ['Site'],
          orcamento: { valor: 1490, moeda: 'BRL' },
          catalogo_extraido: { markdown: '## Cortes' },
        },
      },
    ],
  });
  setSupabaseClientForTests(fake);

  const saved = () => fake.tables.contacts[0].additional_data;

  // Fechou Site + Agenda + Dashboard, com 3 profissionais (valores da ADR 0013)
  const res = await put('c-1', { tipos: ['dashboard', 'site', 'agenda'], profissionais: 3 });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(saved().tipos_projeto, ['Site', 'Agenda', 'Dashboard']);
  assert.equal(saved().orcamento.valor, 3690);
  assert.equal(saved().orcamento.mensalidade, 237);
  assert.equal(saved().orcamento.economia, 780);
  assert.equal(saved().orcamento.prazo_dias_uteis, 20);
  assert.equal(saved().orcamento.profissionais, 3);
  assert.equal(saved().orcamento.origem, 'proposta', 'a closed proposal, not the portal estimate');
  assert.deepEqual(body.orcamento, saved().orcamento, 'returns what it saves');
  assert.deepEqual(body.tipos_projeto, saved().tipos_projeto);
  assert.deepEqual(saved().catalogo_extraido, { markdown: '## Cortes' }, 'other data is kept');

  // Sem número de profissionais, a Agenda é cotada para 1
  await put('c-1', { tipos: ['agenda'] });
  assert.equal(saved().orcamento.mensalidade, 89);
  assert.equal(saved().orcamento.profissionais, 1);

  // Sem Agenda, o número de profissionais não vale nada: fica 1
  await put('c-1', { tipos: ['site'], profissionais: 4 });
  assert.equal(saved().orcamento.profissionais, 1);
});

test('PUT /api/leads/:id/proposal refuses a proposal without a price and leaves the contact untouched', async () => {
  const original = { tipos_projeto: ['Site'], orcamento: { valor: 1490, moeda: 'BRL' } };
  const fake = createFakeSupabase({ contacts: [{ id: 'c-1', additional_data: structuredClone(original) }] });
  setSupabaseClientForTests(fake);

  const dashboardAlone = await put('c-1', { tipos: ['site', 'dashboard'] });
  assert.equal(dashboardAlone.status, 400);
  assert.match((await dashboardAlone.json()).error, /Dashboard.*Agenda/);

  assert.equal((await put('c-1', { tipos: [] })).status, 400);
  assert.equal((await put('c-1', { tipos: 'site' })).status, 400);
  for (const profissionais of [0, -2, 2.5, '3']) {
    assert.equal((await put('c-1', { tipos: ['agenda'], profissionais })).status, 400, `profissionais ${profissionais}`);
  }
  assert.deepEqual(fake.tables.contacts[0].additional_data, original, 'nothing saved on a refusal');

  assert.equal((await put('c-404', { tipos: ['site'] })).status, 404);
});
