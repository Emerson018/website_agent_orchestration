import { NextRequest } from 'next/server';
import { proxyToPortal } from '@/lib/portal-proxy';

// Proposta fechada com o cliente: o backend do portal recalcula o Orçamento pela tabela de preços (ADR 0013)
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return proxyToPortal(`/api/leads/${encodeURIComponent(id)}/proposal`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: await req.text(),
  });
}
