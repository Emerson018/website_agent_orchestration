import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildLeadDossier, extractPlaceQueryFromUrl } from './places_service.js';

import { runMultimodalBusinessDiagnosis } from './multimodal_diagnosis_service.js';
import { CATALOG_BUCKET, catalogStoragePath, newCatalogFileId, parseCatalogUpload } from './catalog_files.js';
import { extractCatalog } from './catalog_extraction.js';
import { geminiErrorStatus } from './gemini_client.js';
import { PROJECT_TYPE_KEYS, normalizeProjectTypes, projectTypeKeysFromLabels } from './project_types.js';
import { quoteProject } from './pricing.js';
import { buildMasterPrompts } from './master_prompt.js';
import { parseInstagram, resolveInstagram } from './instagram.js';
import { buildDossierPhotosZip, downloadDossierPhoto, zipFileName } from './dossier_photos.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carrega as variáveis de ambiente com prioridade e fallback
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../wacrm/.env.local') });
dotenv.config();

export function reloadEnv() {
  dotenv.config({ path: path.join(__dirname, '.env'), override: true });
  dotenv.config({ path: path.resolve(__dirname, '../../../.env'), override: true });
  dotenv.config({ path: path.resolve(__dirname, '../../../wacrm/.env.local'), override: true });
}

const app = express();
const PORT = process.env.PORT || 5000;
const AI_FACTORY_URL = process.env.AI_FACTORY_URL || 'http://localhost:8000';

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Diretório de dados e uploads locais resilientes
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

ensureDirectories();
app.use('/uploads', express.static(UPLOADS_DIR));

// Inicializa o cliente do Supabase
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const isPlaceholderUrl =
  !supabaseUrl ||
  supabaseUrl.includes('placeholder') ||
  supabaseUrl.includes('your-project') ||
  supabaseUrl.includes('seu-projeto');

let supabase = null;
if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('Cliente Supabase inicializado para:', supabaseUrl);
  } catch (initErr) {
    console.warn('[Backend] Aviso ao instanciar Supabase:', initErr.message);
  }
}

let isSupabaseActive = Boolean(supabase && !isPlaceholderUrl);

// Permite que os testes troquem o Supabase real por um cliente em memória
export function setSupabaseClientForTests(client) {
  supabase = client;
  isSupabaseActive = Boolean(client);
}
if (!isSupabaseActive) {
  console.log('[Backend] Supabase não configurado: captação e enriquecimento de leads ficam indisponíveis.');
}

// Rota de Teste de Saúde
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: isSupabaseActive ? 'supabase_connected' : 'not_configured',
    timestamp: new Date().toISOString(),
  });
});

// Endpoint de Upload
app.post('/api/upload', async (req, res) => {
  try {
    const { base64Data, fileName, mimeType } = req.body;
    if (!base64Data || !fileName) {
      return res.status(400).json({ error: 'Os campos base64Data e fileName são obrigatórios.' });
    }

    const cleanBase64 = base64Data.replace(/^data:.*?;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    const uniqueFileName = `${Date.now()}-${fileName}`;

    if (isSupabaseActive) {
      try {
        const filePath = `leads/${uniqueFileName}`;
        const { data, error } = await supabase.storage
          .from('lead-documents')
          .upload(filePath, buffer, {
            contentType: mimeType || 'application/octet-stream',
            upsert: true,
          });

        if (!error) {
          const { data: publicUrlData } = supabase.storage
            .from('lead-documents')
            .getPublicUrl(filePath);

          return res.json({
            name: fileName,
            url: publicUrlData.publicUrl,
            path: filePath,
          });
        }
      } catch (storageErr) {
        console.warn('[Backend] Falha ao enviar para Supabase Storage, gravando localmente:', storageErr.message);
      }
    }

    // Armazenamento local
    const localFilePath = path.join(UPLOADS_DIR, uniqueFileName);
    fs.writeFileSync(localFilePath, buffer);
    const localUrl = `http://localhost:${PORT}/uploads/${uniqueFileName}`;

    console.log(`[Upload] Arquivo salvo no disco local: ${localFilePath}`);
    res.json({
      name: fileName,
      url: localUrl,
      path: `uploads/${uniqueFileName}`,
    });
  } catch (err) {
    console.error('Erro na rota POST /api/upload:', err);
    res.status(500).json({ error: 'Erro interno no upload.', details: err.message });
  }
});

async function attachTagToContact(contactId, tagName, accountId, userId) {
  if (!supabase || !isSupabaseActive || !contactId) return;
  try {
    let { data: tag } = await supabase
      .from('tags')
      .select('id')
      .eq('account_id', accountId)
      .eq('name', tagName)
      .maybeSingle();

    if (!tag) {
      const { data: newTag, error: tagErr } = await supabase
        .from('tags')
        .insert([{
          user_id: userId,
          account_id: accountId,
          name: tagName,
          color: '#10b981'
        }])
        .select('id')
        .maybeSingle();
      if (!tagErr && newTag) tag = newTag;
    }

    if (tag?.id) {
      const { data: existingLink } = await supabase
        .from('contact_tags')
        .select('id')
        .eq('contact_id', contactId)
        .eq('tag_id', tag.id)
        .maybeSingle();

      if (!existingLink) {
        await supabase
          .from('contact_tags')
          .insert([{ contact_id: contactId, tag_id: tag.id }]);
      }
    }
  } catch (err) {
    console.warn('[Backend] Falha ao associar tag ao contato:', err.message);
  }
}

// Orçamento gravado no contato: a cotação da tabela de preços (ADR 0013), com `valor` = Implantação.
// `origem` diz se é a estimativa do formulário ('formulario') ou a proposta que o cliente fechou ('proposta').
// null quando o pedido não tem preço (nenhum tipo conhecido, ou Dashboard sem Agenda).
function orcamentoDe(tipos, profissionais, origem) {
  const cotacao = quoteProject({ tipos, profissionais });
  if (!cotacao) return null;
  const { implantacao, tipos: tiposCotados, ...resto } = cotacao;
  // Sem Agenda o número de profissionais não muda o preço: fica 1
  const equipe = tiposCotados.includes('agenda') ? profissionais : 1;
  return { valor: implantacao, moeda: 'BRL', tipos: tiposCotados, profissionais: equipe, origem, ...resto };
}

// Captação de Lead Briefing: cria ou atualiza o Contato e o Deal no CRM
app.post('/api/leads', async (req, res) => {
  try {
    const {
      project_name: raw_project_name,
      name,
      contact_name,
      company,
      company_name,
      website: raw_website,
      site,
      contact_id: incomingContactId,
      reference_links,
      client_info,
      additional_data,
    } = req.body;

    const contactName =
      name ||
      contact_name ||
      client_info?.name ||
      raw_project_name ||
      'Novo Contato';

    const phone = req.body.phone || client_info?.phone || 'Não informado';
    const email = req.body.email || client_info?.email || 'Não informado';
    // "Site ou Instagram" no formulário: um @perfil ou link do Instagram não é o site do negócio
    const instagramInformado = parseInstagram(raw_website || site);
    const website = instagramInformado ? null : raw_website || site || reference_links?.[0]?.url || null;

    const companyName =
      company ||
      company_name ||
      raw_project_name ||
      null;

    if (!raw_project_name && !company && !name && !contact_name) {
      return res.status(400).json({ error: 'Informe ao menos o nome do responsável ou da empresa.' });
    }

    if (!isSupabaseActive) {
      return res.status(503).json({ error: 'Supabase não configurado: não é possível registrar o lead no CRM.' });
    }

    let finalAdditionalData = additional_data ? { ...additional_data } : {};
    if (instagramInformado) finalAdditionalData.instagram = instagramInformado;
    if (website) {
      const existingLinks = Array.isArray(finalAdditionalData.links) ? [...finalAdditionalData.links] : [];
      if (!existingLinks.some((l) => l.url === website)) {
        existingLinks.push({ label: 'Site Oficial', url: website });
      }
      finalAdditionalData.links = existingLinks;
    }

    // Tipos de projeto escolhidos no formulário (Site, Agenda, Dashboard), para o CRM mostrar no contato.
    const projectTypes = normalizeProjectTypes(req.body.project_types);
    if (projectTypes.length > 0) {
      finalAdditionalData.tipos_projeto = projectTypes;
    }

    // Orçamento do projeto fica no próprio contato (o CRM não tem mais Pipelines/Deals).
    // É sempre calculado aqui pela tabela de preços (ADR 0013): qualquer valor enviado pelo navegador é ignorado.
    // A Agenda é cotada para 1 profissional até o operador ajustar a proposta no CRM (PUT /api/leads/:id/proposal).
    delete finalAdditionalData.orcamento;
    const orcamento = orcamentoDe(projectTypeKeysFromLabels(projectTypes), 1, 'formulario');
    if (orcamento) finalAdditionalData.orcamento = orcamento;

    let defaultUserId = '2b66650c-a300-4239-b922-2aab9bccac6f';
    let defaultAccountId = '98006e91-88b1-44ea-9178-50c257cd973f';
    let contactId = incomingContactId || null;

    try {
      let { data: profile } = await supabase
        .from('profiles')
        .select('user_id, account_id')
        .eq('email', 'admin@wacrm.com')
        .maybeSingle();

      if (!profile) {
        const { data: fallbackProfile } = await supabase
          .from('profiles')
          .select('user_id, account_id')
          .limit(1)
          .maybeSingle();
        profile = fallbackProfile;
      }

      if (profile?.user_id) defaultUserId = profile.user_id;
      if (profile?.account_id) defaultAccountId = profile.account_id;

      const phone_normalized = phone.replace(/\D/g, '');

      // 1. Busca ou cria Contato no WACRM
      if (!contactId && phone_normalized) {
        const { data: existingContact } = await supabase
          .from('contacts')
          .select('id')
          .eq('account_id', defaultAccountId)
          .eq('phone_normalized', phone_normalized)
          .limit(1)
          .maybeSingle();

        if (existingContact) {
          contactId = existingContact.id;
        }
      }

      if (contactId) {
        const contactUpdatePayload = {
          name: contactName,
          company: companyName,
          additional_data: finalAdditionalData,
          updated_at: new Date().toISOString()
        };
        if (email && email !== 'Não informado') {
          contactUpdatePayload.email = email;
        }
        if (website) {
          contactUpdatePayload.website = website;
        }
        let { error: updateError } = await supabase
          .from('contacts')
          .update(contactUpdatePayload)
          .eq('id', contactId);

        if (updateError && updateError.message && updateError.message.includes("'website' column")) {
          delete contactUpdatePayload.website;
          await supabase
            .from('contacts')
            .update(contactUpdatePayload)
            .eq('id', contactId);
        }
      } else {
        const newContactPayload = {
          user_id: defaultUserId,
          account_id: defaultAccountId,
          phone: phone,
          name: contactName,
          company: companyName,
          email: email,
          website: website || null,
          additional_data: finalAdditionalData,
        };

        let { data: newContact, error: contactError } = await supabase
          .from('contacts')
          .insert([newContactPayload])
          .select('id')
          .single();

        if (contactError && contactError.message && contactError.message.includes("'website' column")) {
          delete newContactPayload.website;
          const retry = await supabase
            .from('contacts')
            .insert([newContactPayload])
            .select('id')
            .single();
          newContact = retry.data;
          contactError = retry.error;
        }

        if (!contactError && newContact) {
          contactId = newContact.id;
          console.log(`[Backend] Contato registrado no CRM com sucesso! ID: ${contactId}`);
        } else if (contactError) {
          console.warn('[Backend] Erro ao criar contato no CRM:', contactError.message);
        }
      }

      // 2. Associa tag 'Fábrica de Sites' ao contato
      if (contactId) {
        await attachTagToContact(contactId, 'Fábrica de Sites', defaultAccountId, defaultUserId);
      }
    } catch (crmResolveErr) {
      console.warn('[Backend] Aviso ao sincronizar CRM com Supabase:', crmResolveErr.message);
    }

    if (!contactId) {
      return res.status(502).json({ error: 'Não foi possível registrar o contato no CRM.' });
    }

    console.log(`[Backend] Lead registrado no CRM (contato ${contactId}), aguardando o Decision Gate.`);
    res.status(201).json({ success: true, contact_id: contactId });
  } catch (err) {
    console.error('Erro na rota POST /api/leads:', err);
    res.status(500).json({ error: 'Erro interno do servidor.', details: err.message });
  }
});

// Rota de consulta direta ao Google Places
app.post('/api/dossie/consultar', async (req, res) => {
  try {
    reloadEnv();
    const { query, url } = req.body;
    const target = url || query;
    if (!target) {
      return res.status(400).json({ error: 'Informe a URL ou nome do estabelecimento para consulta.' });
    }
    const result = await buildLeadDossier(target, process.env.GOOGLE_MAPS_API_KEY);
    if (!result.success) {
      return res.status(result.code === 'MISSING_API_KEY' ? 412 : 400).json(result);
    }
    return res.json(result);
  } catch (err) {
    console.error('Erro na rota /api/dossie/consultar:', err.message);
    res.status(500).json({ error: 'Erro ao consultar Google Places.', details: err.message });
  }
});

// Rota de enriquecimento de Lead com Dossiê
app.post('/api/leads/:id/enrich-dossier', async (req, res) => {
  const { id } = req.params;
  try {
    let contactRecord = null;
    if (isSupabaseActive) {
      const { data: cData } = await supabase
        .from('contacts')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (cData) contactRecord = cData;
    }

    if (!contactRecord) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    // Extrai possíveis links de Google Maps ou websites de additional_data.links se houver
    let linkFromAdditional = null;
    if (contactRecord?.additional_data?.links && Array.isArray(contactRecord.additional_data.links)) {
      const mapsLink = contactRecord.additional_data.links.find(
        (l) => l?.url && (l.url.includes('google.com/maps') || l.url.includes('maps.app.goo.gl') || l.url.includes('share.google'))
      );
      const siteLink = contactRecord.additional_data.links.find(
        (l) => l?.url && (l.label?.toLowerCase().includes('site') || l.url.startsWith('http'))
      );
      linkFromAdditional = mapsLink?.url || siteLink?.url || null;
    }

    const candidateQuery =
      req.body?.query ||
      linkFromAdditional ||
      contactRecord?.additional_data?.query ||
      contactRecord?.additional_data?.website ||
      contactRecord?.company ||
      contactRecord?.name ||
      '';

    if (!candidateQuery) {
      return res.status(400).json({ error: 'Lead não possui site, link do Google Maps ou nome de empresa para enriquecimento.' });
    }

    const mapsKey = process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_API_KEY;
    const fallbackName =
      contactRecord?.company ||
      contactRecord?.name ||
      '';

    const result = await buildLeadDossier(candidateQuery, mapsKey, {
      additionalLinks: contactRecord?.additional_data?.links || [],
      fallbackQuery: fallbackName,
    });
    if (!result.success) {
      return res.status(result.code === 'MISSING_API_KEY' ? 412 : 400).json(result);
    }
    // Data da consulta: o Prompt Mestre fica Desatualizado quando o dossiê é mais novo que ele
    result.dossie = { ...result.dossie, consultado_em: new Date().toISOString() };

    const contactId = contactRecord.id;
    const { data: contact, error: getErr } = await supabase
      .from('contacts')
      .select('id, company, additional_data')
      .eq('id', contactId)
      .maybeSingle();

    if (getErr) {
      console.warn(`[GoogleMaps] Erro ao buscar contact(${contactId}):`, getErr.message);
    }

    const currentAddData = contact?.additional_data || {};
    const verifiedName = result.dossie?.nome_verificado;
    const verifiedWebsite = result.dossie?.site_oficial;

    const updateContactFields = {
      additional_data: {
        ...currentAddData,
        website: verifiedWebsite || currentAddData.website || '',
        maps_url: req.body?.query || currentAddData.maps_url || '',
        maps_search_link: req.body?.query || currentAddData.maps_search_link || '',
        dossie: result.dossie,
      },
    };

    // Preserva o nome do briefing anterior se for diferente do Maps
    if (contact?.company && verifiedName && contact.company !== verifiedName) {
      if (!currentAddData.nome_original_briefing) {
        updateContactFields.additional_data.nome_original_briefing = contact.company;
      }
    }

    // Atualiza company com o nome oficial verificado
    if (verifiedName) {
      updateContactFields.company = verifiedName;
    }

    // Importante: contacts.phone NUNCA é sobrescrito aqui! Permanece intacto como o WhatsApp do lead.
    const { error: updErr } = await supabase
      .from('contacts')
      .update(updateContactFields)
      .eq('id', contactId);

    if (updErr) {
      console.error(`[GoogleMaps] Erro ao salvar dossiê em contacts(${contactId}):`, updErr);
    } else {
      console.log(`[GoogleMaps] Dossiê salvo com sucesso em contacts(${contactId})!`);
    }

    return res.json({ success: true, dossie: result.dossie });
  } catch (err) {
    console.error(`Erro ao enriquecer dossiê do lead ${id}:`, err.message);
    res.status(500).json({ error: 'Erro ao gerar dossiê do lead.', details: err.message });
  }
});

app.post('/api/leads/:id/scrape-deep', async (req, res) => {
  const { id } = req.params;
  const reqUrls = req.body?.urls;

  try {
    let contactRecord = null;
    if (isSupabaseActive) {
      const { data: cData } = await supabase
        .from('contacts')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (cData) contactRecord = cData;
    }

    if (!contactRecord) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    // Coleta URLs candidatas
    let candidateUrls = [];
    if (Array.isArray(reqUrls) && reqUrls.length > 0) {
      candidateUrls = reqUrls.filter((u) => typeof u === 'string' && u.trim().startsWith('http'));
    }

    const currentAddData = contactRecord.additional_data || {};

    if (candidateUrls.length === 0 && Array.isArray(currentAddData.scraping_urls)) {
      candidateUrls = currentAddData.scraping_urls.filter((u) => typeof u === 'string' && u.trim().startsWith('http'));
    }

    if (candidateUrls.length === 0 && Array.isArray(currentAddData.links)) {
      candidateUrls = currentAddData.links
        .map((l) => (typeof l === 'string' ? l : l?.url))
        .filter((u) => typeof u === 'string' && u.trim().startsWith('http'));
    }

    if (candidateUrls.length === 0 && currentAddData.website) {
      const w = currentAddData.website.trim();
      candidateUrls.push(w.startsWith('http') ? w : `https://${w}`);
    }

    if (candidateUrls.length === 0 && currentAddData.dossie?.site_oficial) {
      const s = currentAddData.dossie.site_oficial.trim();
      candidateUrls.push(s.startsWith('http') ? s : `https://${s}`);
    }

    // Deduplica URLs
    candidateUrls = Array.from(new Set(candidateUrls));

    if (candidateUrls.length === 0) {
      return res.status(400).json({ error: 'Nenhuma URL informada ou cadastrada para este lead para realizar a raspagem.' });
    }

    const pythonServiceUrl = AI_FACTORY_URL;
    console.log(`[ScrapeDeep] Disparando raspagem para ${candidateUrls.length} URLs do lead ${id} em ${pythonServiceUrl}`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    let scraperResponse;
    try {
      scraperResponse = await fetch(`${pythonServiceUrl}/api/scrape/deep`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: candidateUrls, timeout: 25 }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!scraperResponse.ok) {
      const errText = await scraperResponse.text();
      return res.status(scraperResponse.status).json({
        error: `Falha no serviço de raspagem (${scraperResponse.status}): ${errText}`,
      });
    }

    const scrapedData = await scraperResponse.json();

    // Persistência no Supabase
    const contactId = contactRecord.id;

    if (isSupabaseActive && contactId) {
      const { data: freshContact } = await supabase
        .from('contacts')
        .select('additional_data')
        .eq('id', contactId)
        .maybeSingle();

      const baseAddData = freshContact?.additional_data || currentAddData || {};
      const updatedAddData = {
        ...baseAddData,
        scraping_urls: candidateUrls,
        scraped_data: scrapedData,
      };

      const { error: updErr } = await supabase
        .from('contacts')
        .update({ additional_data: updatedAddData })
        .eq('id', contactId);

      if (updErr) {
        console.warn(`[ScrapeDeep] Erro ao salvar scraped_data no contact(${contactId}):`, updErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      scraped_data: scrapedData,
      urls: candidateUrls,
    });
  } catch (error) {
    console.error(`[ScrapeDeep] Erro no endpoint para lead ${id}:`, error);
    return res.status(500).json({
      error: `Erro ao executar raspagem profunda: ${error.message}`,
    });
  }
});

async function findContact(id) {
  if (!isSupabaseActive) return null;
  const { data } = await supabase.from('contacts').select('*').eq('id', id).maybeSingle();
  return data || null;
}

// O que o Prompt Mestre lê do contato (o diagnóstico entra à parte, quando já existe)
function masterPromptInputFrom(contact, additionalData) {
  const dossie = additionalData.dossie || null;
  const website = contact.website || '';
  return {
    instagram: resolveInstagram({
      instagram: additionalData.instagram,
      website,
      links: additionalData.links,
      resultadosWeb: dossie?.resultados_web,
    }),
    // O campo do contato às vezes guarda o Instagram ou o link do Maps: esses não são o site do negócio
    siteAtual: parseInstagram(website) || /maps|goo\.gl/i.test(website) ? '' : website,
    companyName: contact.company || contact.name || dossie?.nome_verificado || 'Empresa',
    dossie,
    scrapedData: additionalData.scraped_data || null,
    mapsUrl: dossie?.google_maps_url || additionalData.maps_url || additionalData.maps_search_link || '',
    catalogoExtraido: additionalData.catalogo_extraido || null,
    designDoCliente: additionalData.design_do_cliente?.markdown || '',
    tiposProjeto: additionalData.tipos_projeto || [],
  };
}

// Refaz os Prompts Mestre (um por Tipo de Projeto) a partir dos dados salvos, sem chamar o Gemini
function rebuildMasterPrompts(contact, additionalData) {
  if (!additionalData.diagnostico_ia) return null;
  return buildMasterPrompts({ ...masterPromptInputFrom(contact, additionalData), diagnostico: additionalData.diagnostico_ia });
}

/**
 * Grava os textos novos em additional_data.prompts_mestre ({ tipo: { texto, gerado_em } }), cada tipo com
 * a sua data, mantendo os tipos não refeitos. O prompt único antigo (prompt_mestre) sai: o WACRM o lê
 * como aba Site só até os prompts por tipo existirem.
 */
function withMasterPrompts(additionalData, textosPorTipo) {
  const geradoEm = new Date().toISOString();
  const atuais = additionalData.prompts_mestre && typeof additionalData.prompts_mestre === 'object' ? { ...additionalData.prompts_mestre } : {};
  // Lead antigo: o prompt único vira a aba Site antes de sair, para nada se perder
  if (!atuais.site && typeof additionalData.prompt_mestre === 'string' && additionalData.prompt_mestre.trim()) {
    atuais.site = { texto: additionalData.prompt_mestre, gerado_em: additionalData.prompt_mestre_gerado_em || null };
  }
  const novos = Object.fromEntries(Object.entries(textosPorTipo).map(([tipo, texto]) => [tipo, { texto, gerado_em: geradoEm }]));
  const next = { ...additionalData, prompts_mestre: { ...atuais, ...novos } };
  delete next.prompt_mestre;
  delete next.prompt_mestre_gerado_em;
  return next;
}

// Salva o Catálogo Extraído e, se houver diagnóstico, os Prompts Mestre refeitos
async function saveExtractedCatalog(contact, catalogoExtraido) {
  let additionalData = { ...(contact.additional_data || {}), catalogo_extraido: catalogoExtraido };
  const prompts = rebuildMasterPrompts(contact, additionalData);
  if (prompts) additionalData = withMasterPrompts(additionalData, prompts);
  const { error } = await supabase.from('contacts').update({ additional_data: additionalData }).eq('id', contact.id);
  return { error, promptsMestre: additionalData.prompts_mestre || null };
}

async function saveCatalogFiles(contact, files) {
  const { error } = await supabase
    .from('contacts')
    .update({ additional_data: { ...(contact.additional_data || {}), catalogo_arquivos: files } })
    .eq('id', contact.id);
  return error;
}

// Catálogo Extraído: envio de arquivos (imagens e PDF) do lead
app.post('/api/leads/:id/catalog-files', async (req, res) => {
  const { id } = req.params;
  try {
    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const parsed = parseCatalogUpload(req.body?.files);
    if (!parsed.ok) {
      return res.status(parsed.status).json({ error: parsed.error });
    }

    const stored = [];
    for (const file of parsed.files) {
      const path = catalogStoragePath(contact.id, file.name);
      const { error: upErr } = await supabase.storage
        .from(CATALOG_BUCKET)
        .upload(path, file.buffer, { contentType: file.mimeType, upsert: false });
      if (upErr) {
        // Desfaz o que já subiu neste envio para não deixar arquivos órfãos
        if (stored.length > 0) await supabase.storage.from(CATALOG_BUCKET).remove(stored.map((f) => f.path));
        return res.status(502).json({ error: `Falha ao guardar "${file.name}": ${upErr.message}` });
      }
      const { data: urlData } = supabase.storage.from(CATALOG_BUCKET).getPublicUrl(path);
      stored.push({
        id: newCatalogFileId(),
        name: file.name,
        mime_type: file.mimeType,
        size: file.buffer.length,
        path,
        url: urlData.publicUrl,
        enviado_em: new Date().toISOString(),
      });
    }

    const current = Array.isArray(contact.additional_data?.catalogo_arquivos) ? contact.additional_data.catalogo_arquivos : [];
    const files = [...current, ...stored];
    const saveErr = await saveCatalogFiles(contact, files);
    if (saveErr) {
      return res.status(502).json({ error: `Falha ao registrar os arquivos no contato: ${saveErr.message}` });
    }
    return res.status(201).json({ success: true, files });
  } catch (err) {
    console.error(`[Catalogo] Erro ao enviar arquivos do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao enviar arquivos do catálogo.', details: err.message });
  }
});

// Catálogo Extraído: remoção de um arquivo do lead
app.delete('/api/leads/:id/catalog-files/:fileId', async (req, res) => {
  const { id, fileId } = req.params;
  try {
    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const current = Array.isArray(contact.additional_data?.catalogo_arquivos) ? contact.additional_data.catalogo_arquivos : [];
    const target = current.find((f) => f.id === fileId);
    if (!target) {
      return res.status(404).json({ error: 'Arquivo não encontrado no catálogo deste lead.' });
    }

    if (target.path) {
      const { error: rmErr } = await supabase.storage.from(CATALOG_BUCKET).remove([target.path]);
      if (rmErr) {
        return res.status(502).json({ error: `Falha ao remover "${target.name}" do Storage: ${rmErr.message}` });
      }
    }
    const files = current.filter((f) => f.id !== fileId);
    const saveErr = await saveCatalogFiles(contact, files);
    if (saveErr) {
      return res.status(502).json({ error: `Falha ao atualizar os arquivos do contato: ${saveErr.message}` });
    }
    return res.json({ success: true, files });
  } catch (err) {
    console.error(`[Catalogo] Erro ao remover arquivo ${fileId} do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao remover arquivo do catálogo.', details: err.message });
  }
});

// Catálogo Extraído: envia todos os arquivos guardados do lead ao Gemini
app.post('/api/leads/:id/extract-catalog', async (req, res) => {
  const { id } = req.params;
  try {
    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const files = Array.isArray(contact.additional_data?.catalogo_arquivos) ? contact.additional_data.catalogo_arquivos : [];
    const result = await extractCatalog({
      files,
      companyName: contact.company || contact.name || contact.additional_data?.dossie?.nome_verificado,
    });

    if (!result.success) {
      const status = { NO_FILES: 400, FILES_TOO_LARGE: 413 }[result.code] || geminiErrorStatus(result.code);
      return res.status(status).json(result);
    }

    const catalogoExtraido = {
      markdown: result.markdown,
      gerado_em: new Date().toISOString(),
      modelo_utilizado: result.model,
      arquivos_processados: result.processed,
      editado_manualmente: false,
    };

    // Relê o contato para não sobrescrever o que mudou durante a chamada ao Gemini
    const latestContact = (await findContact(id)) || contact;
    const { error: saveErr, promptsMestre } = await saveExtractedCatalog(latestContact, catalogoExtraido);
    if (saveErr) {
      return res.status(502).json({ error: `Falha ao salvar o catálogo no contato: ${saveErr.message}` });
    }

    return res.json({
      success: true,
      catalogo_extraido: catalogoExtraido,
      prompts_mestre: promptsMestre,
    });
  } catch (err) {
    console.error(`[Catalogo] Erro ao extrair catálogo do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao extrair o catálogo.', details: err.message });
  }
});

// Catálogo Extraído: salva a edição manual do operador
app.put('/api/leads/:id/extracted-catalog', async (req, res) => {
  const { id } = req.params;
  try {
    const markdown = typeof req.body?.markdown === 'string' ? req.body.markdown.trim() : '';
    if (!markdown) {
      return res.status(400).json({ error: 'O catálogo não pode ficar vazio.' });
    }

    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const catalogoExtraido = {
      ...(contact.additional_data?.catalogo_extraido || {}),
      markdown,
      editado_manualmente: true,
      editado_em: new Date().toISOString(),
    };
    const { error: saveErr, promptsMestre } = await saveExtractedCatalog(contact, catalogoExtraido);
    if (saveErr) {
      return res.status(502).json({ error: `Falha ao salvar o catálogo no contato: ${saveErr.message}` });
    }
    return res.json({
      success: true,
      catalogo_extraido: catalogoExtraido,
      prompts_mestre: promptsMestre,
    });
  } catch (err) {
    console.error(`[Catalogo] Erro ao salvar edição do catálogo do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao salvar o catálogo.', details: err.message });
  }
});

// Entrega uma foto do dossiê pela posição, para o navegador nunca receber o link do Google com a chave
app.get('/api/leads/:id/photos/:index', async (req, res) => {
  const { id, index } = req.params;
  try {
    const contact = await findContact(id);
    const foto = /^\d+$/.test(index) ? contact?.additional_data?.dossie?.fotos?.[Number(index)] : null;
    if (!foto?.photo_url) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    const photo = await downloadDossierPhoto(foto.photo_url);
    if (!photo) {
      return res.status(502).json({ error: 'Não foi possível carregar a foto do Google.' });
    }

    res.set({ 'Content-Type': photo.contentType, 'Cache-Control': 'private, max-age=86400' });
    return res.send(photo.data);
  } catch (err) {
    console.error(`[Fotos] Erro ao carregar a foto ${index} do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao carregar a foto.' });
  }
});

// Baixa as fotos do dossiê num ZIP. Foto que falhar fica de fora e é contada no cabeçalho X-Fotos-Ignoradas.
app.get('/api/leads/:id/photos.zip', async (req, res) => {
  const { id } = req.params;
  try {
    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const dossie = contact.additional_data?.dossie;
    if (!Array.isArray(dossie?.fotos) || dossie.fotos.length === 0) {
      return res.status(404).json({ error: 'Este lead não tem fotos no dossiê.' });
    }

    const { zip, skipped } = await buildDossierPhotosZip({ fotos: dossie.fotos });
    if (!zip) {
      return res.status(502).json({ error: 'Não foi possível baixar as fotos do Google. Consulte o Google Maps de novo e tente outra vez.' });
    }

    const fileName = zipFileName(contact.company || dossie.nome_verificado || contact.name);
    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'X-Fotos-Ignoradas': String(skipped),
    });
    return res.send(zip);
  } catch (err) {
    console.error(`[Fotos] Erro ao montar o ZIP do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao preparar as fotos.' });
  }
});

// Design do Cliente: o DESIGN.md do primeiro projeto deste cliente. Texto vazio limpa.
// A data salva deixa os Prompts Mestre Desatualizados até serem refeitos.
app.put('/api/leads/:id/client-design', async (req, res) => {
  const { id } = req.params;
  try {
    if (typeof req.body?.markdown !== 'string') {
      return res.status(400).json({ error: 'Envie o design em texto (markdown).' });
    }
    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }
    const designDoCliente = { markdown: req.body.markdown.trim(), salvo_em: new Date().toISOString() };
    const additionalData = { ...(contact.additional_data || {}), design_do_cliente: designDoCliente };
    const { error } = await supabase.from('contacts').update({ additional_data: additionalData }).eq('id', contact.id);
    if (error) {
      return res.status(502).json({ error: `Falha ao salvar o Design do Cliente: ${error.message}` });
    }
    return res.json({ success: true, design_do_cliente: designDoCliente });
  } catch (err) {
    console.error(`[DesignDoCliente] Erro ao salvar o design do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao salvar o Design do Cliente.', details: err.message });
  }
});

// Proposta fechada com o cliente: o operador registra os Tipos de Projeto (o Dashboard só com a Agenda)
// e o número de profissionais da Agenda. Substitui a escolha do formulário e recalcula o Orçamento.
app.put('/api/leads/:id/proposal', async (req, res) => {
  const { id } = req.params;
  try {
    const { tipos, profissionais = 1 } = req.body || {};
    if (!Array.isArray(tipos)) {
      return res.status(400).json({ error: 'Envie os Tipos de Projeto da proposta em uma lista.' });
    }
    if (!Number.isInteger(profissionais) || profissionais < 1) {
      return res.status(400).json({ error: 'O número de profissionais deve ser um número inteiro a partir de 1.' });
    }
    const orcamento = orcamentoDe(tipos, profissionais, 'proposta');
    if (!orcamento) {
      const semAgenda = tipos.includes('dashboard') && !tipos.includes('agenda');
      return res.status(400).json({
        error: semAgenda ? 'O Dashboard só é vendido junto com a Agenda.' : 'Escolha pelo menos um Tipo de Projeto.',
      });
    }

    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }
    const tiposProjeto = normalizeProjectTypes(orcamento.tipos);
    const additionalData = { ...(contact.additional_data || {}), tipos_projeto: tiposProjeto, orcamento };
    const { error } = await supabase.from('contacts').update({ additional_data: additionalData }).eq('id', contact.id);
    if (error) {
      return res.status(502).json({ error: `Falha ao salvar a proposta: ${error.message}` });
    }
    return res.json({ success: true, tipos_projeto: tiposProjeto, orcamento });
  } catch (err) {
    console.error(`[Proposta] Erro ao salvar a proposta do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao salvar a proposta.', details: err.message });
  }
});

// Refaz o Prompt Mestre de um Tipo de Projeto a partir dos dados salvos. Não chama o Gemini.
app.post('/api/leads/:id/master-prompts', async (req, res) => {
  const { id } = req.params;
  try {
    const tipo = req.body?.tipo;
    if (!PROJECT_TYPE_KEYS.includes(tipo)) {
      return res.status(400).json({ error: `Tipo de projeto inválido. Use: ${PROJECT_TYPE_KEYS.join(', ')}.` });
    }

    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const additionalData = contact.additional_data || {};
    const prompts = rebuildMasterPrompts(contact, additionalData);
    if (!prompts) {
      return res.status(409).json({ error: 'Gere o diagnóstico primeiro: o Prompt Mestre depende dele.' });
    }

    const nextAdd = withMasterPrompts(additionalData, { [tipo]: prompts[tipo] });
    const { error } = await supabase.from('contacts').update({ additional_data: nextAdd }).eq('id', contact.id);
    if (error) {
      return res.status(502).json({ error: `Falha ao salvar o Prompt Mestre: ${error.message}` });
    }
    return res.json({ success: true, prompts_mestre: nextAdd.prompts_mestre });
  } catch (err) {
    console.error(`[PromptMestre] Erro ao refazer o prompt do lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao refazer o Prompt Mestre.', details: err.message });
  }
});

// Desqualificação (Decision Gate): motivos aceitos
const DISQUALIFY_REASONS = ['Já tem site', 'Sem perfil para o serviço', 'Sem resposta', 'Fora da região', 'Outro'];

// Desqualifica o lead: Deals abertos viram perdidos e o motivo fica registrado no contato
app.post('/api/leads/:id/disqualify', async (req, res) => {
  const { id } = req.params;
  try {
    const motivo = typeof req.body?.motivo === 'string' ? req.body.motivo.trim() : '';
    if (!DISQUALIFY_REASONS.includes(motivo)) {
      return res.status(400).json({ error: `Escolha um motivo: ${DISQUALIFY_REASONS.join(', ')}.` });
    }
    const detalhe = typeof req.body?.detalhe === 'string' ? req.body.detalhe.trim() : '';

    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const { data: deals, error: dealsErr } = await supabase.from('deals').select('id, status').eq('contact_id', contact.id);
    if (dealsErr) {
      return res.status(502).json({ error: `Falha ao consultar os Deals do lead: ${dealsErr.message}` });
    }
    const openDeals = (deals || []).filter((d) => d.status === 'open').map((d) => d.id);

    // Grava o registro primeiro: se fechar algum Deal falhar, o Reabrir ainda sabe quais reabrir
    const desqualificacao = {
      motivo,
      ...(detalhe ? { detalhe } : {}),
      em: new Date().toISOString(),
      deals_fechados: openDeals,
    };
    const { error: saveErr } = await supabase
      .from('contacts')
      .update({ additional_data: { ...(contact.additional_data || {}), desqualificacao } })
      .eq('id', contact.id);
    if (saveErr) {
      return res.status(502).json({ error: `Falha ao registrar a desqualificação: ${saveErr.message}` });
    }

    for (const dealId of openDeals) {
      const { error } = await supabase.from('deals').update({ status: 'lost' }).eq('id', dealId);
      if (error) {
        return res.status(502).json({
          error: `Desqualificação registrada, mas falhou ao marcar o Deal como perdido: ${error.message}`,
        });
      }
    }
    return res.json({ success: true, desqualificacao });
  } catch (err) {
    console.error(`[DecisionGate] Erro ao desqualificar o lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao desqualificar o lead.', details: err.message });
  }
});

// Reabre um lead desqualificado: reabre só os Deals fechados pela desqualificação
app.post('/api/leads/:id/reopen', async (req, res) => {
  const { id } = req.params;
  try {
    const contact = await findContact(id);
    if (!contact) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }
    const record = contact.additional_data?.desqualificacao;
    if (!record) {
      return res.status(409).json({ error: 'Este lead não está desqualificado.' });
    }

    for (const dealId of Array.isArray(record.deals_fechados) ? record.deals_fechados : []) {
      const { error } = await supabase.from('deals').update({ status: 'open' }).eq('id', dealId);
      if (error) {
        return res.status(502).json({ error: `Falha ao reabrir o Deal: ${error.message}` });
      }
    }

    const { desqualificacao: _removed, ...rest } = contact.additional_data || {};
    const { error: saveErr } = await supabase.from('contacts').update({ additional_data: rest }).eq('id', contact.id);
    if (saveErr) {
      return res.status(502).json({ error: `Falha ao remover a desqualificação: ${saveErr.message}` });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error(`[DecisionGate] Erro ao reabrir o lead ${id}:`, err.message);
    return res.status(500).json({ error: 'Erro ao reabrir o lead.', details: err.message });
  }
});

app.post('/api/leads/:id/diagnose', async (req, res) => {
  const { id } = req.params;
  console.log(`[Diagnostico] Iniciando diagnóstico multimodal da IA para lead ID: ${id}`);

  try {
    let contactRecord = null;
    if (isSupabaseActive) {
      const { data: cData } = await supabase
        .from('contacts')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (cData) contactRecord = cData;
    }

    if (!contactRecord) {
      return res.status(404).json({ error: 'Lead ou contato não encontrado no sistema.' });
    }

    const promptInput = masterPromptInputFrom(contactRecord, contactRecord.additional_data || {});
    if (!promptInput.dossie) {
      return res.status(400).json({
        success: false,
        error: 'Lead não possui Dossiê do Google Maps. Consulte o Maps antes de gerar o diagnóstico.',
      });
    }

    const result = await runMultimodalBusinessDiagnosis({
      ...promptInput,
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
    });

    if (!result.success) {
      const statusCode = geminiErrorStatus(result.code);
      return res.status(statusCode).json(result);
    }

    // Persistência em contacts.additional_data
    const { data: ct } = await supabase
      .from('contacts')
      .select('additional_data')
      .eq('id', contactRecord.id)
      .maybeSingle();

    const curAdd = ct?.additional_data || {};
    const nextAdd = withMasterPrompts({ ...curAdd, diagnostico_ia: result.diagnostico }, result.prompts_mestre);
    await supabase.from('contacts').update({ additional_data: nextAdd }).eq('id', contactRecord.id);

    return res.json({
      success: true,
      diagnostico: result.diagnostico,
      prompts_mestre: nextAdd.prompts_mestre,
    });
  } catch (err) {
    console.error(`Erro ao gerar diagnóstico multimodal do lead ${id}:`, err.message);
    res.status(500).json({ error: 'Erro interno ao processar diagnóstico da IA.', details: err.message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`Servidor Backend rodando com sucesso na porta ${PORT}`);
  console.log(`URL base da API: http://localhost:${PORT}`);
  console.log(`Serviço de raspagem em: ${AI_FACTORY_URL}`);
  console.log(`Status Supabase: ${isSupabaseActive ? supabaseUrl : 'não configurado'}`);
  console.log(`==================================================`);
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

process.on('unhandledRejection', (reason) => {
  console.error('[Backend] Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Backend] Uncaught Exception:', err);
});

export { server, app };
