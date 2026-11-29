import { describe, expect, it } from "vitest";
import { quoteOf } from "./quote";

describe("quoteOf", () => {
  it("reads the quote the portal computed for a Combinação", () => {
    const contact = {
      additional_data: {
        orcamento: {
          valor: 2990,
          moeda: "BRL",
          tipos: ["site", "agenda"],
          profissionais: 1,
          origem: "formulario",
          mensalidade: 148,
          economia: 490,
          prazo_dias_uteis: 15,
          parcela_10x: 299,
          pix: 2840.5,
        },
      },
    };
    expect(quoteOf(contact)).toEqual({
      implantacao: 2990,
      moeda: "BRL",
      mensalidade: 148,
      economia: 490,
      prazoDiasUteis: 15,
      profissionais: 1,
      fechado: false,
    });
  });

  it("reads a closed proposal with the Agenda's professionals", () => {
    const quote = quoteOf({
      additional_data: {
        orcamento: { valor: 1990, moeda: "BRL", tipos: ["agenda"], profissionais: 3, origem: "proposta", mensalidade: 129, economia: 0, prazo_dias_uteis: 10 },
      },
    });
    expect(quote?.fechado).toBe(true);
    expect(quote?.profissionais).toBe(3);
    expect(quote?.mensalidade).toBe(129);
  });

  it("keeps an old quote that only has the value", () => {
    expect(quoteOf({ additional_data: { orcamento: { valor: 1590, moeda: "BRL" } } })).toEqual({
      implantacao: 1590,
      moeda: "BRL",
      mensalidade: null,
      economia: 0,
      prazoDiasUteis: null,
      profissionais: 1,
      fechado: false,
    });
  });

  it("has no quote when the contact has none or it is malformed", () => {
    expect(quoteOf(null)).toBeNull();
    expect(quoteOf({ additional_data: null })).toBeNull();
    expect(quoteOf({ additional_data: { orcamento: { moeda: "BRL" } } })).toBeNull();
    expect(quoteOf({ additional_data: { orcamento: "2990" } })).toBeNull();
  });
});
