-- Concurso Pure Black · CORUN × Amorin: consulta ÚNICA que gera os dados do JÚRI da página do resultado (seções jmeta, jurados e juri de dados.js).
-- Só leitura. Banco da casa (corun-revolution), esquema concurso, edição 'concurso-tatuagem-2026'. Rodada em 09/12/2026 às 18:24.
-- Como usar: rodar, copiar cada linha (k, t) para dados.js e conferir o md5 de cada seção com
--   node CLAUDE_conferir_dados_da_pagina.mjs   (tem de dizer OK em todas as seções).
-- A média e a posição vêm da função do próprio concurso (concurso.juri_calcular), a mesma que o sistema usa para apurar.
-- A seção 'perfis' não vai para dados.js: serviu só para achar as fotos PÚBLICAS das três obras citadas na página.
-- Nenhuma seção devolve conta, e-mail ou telefone de jurado ou de participante: só o nome público do jurado e o @ público da obra.
with jc as materialized (
  select (j->>'obra_id')::uuid obra_id, (j->>'posicao')::int pos, j->>'media' media, j->'criterios' crit, (j->>'jurados')::int nj, (j->>'impedidos')::int imp
  from jsonb_array_elements(concurso.juri_calcular('concurso-tatuagem-2026')) j),
jr as materialized (
  select jurado_chave, nome_publico, row_number() over (order by criado_em, id) n
  from concurso.jurados j where edicao = 'concurso-tatuagem-2026' and not teste
    and exists (select 1 from concurso.notas n where n.edicao = j.edicao and n.jurado_chave = j.jurado_chave and not n.teste)),
nt as materialized (
  select n.obra_id, jr.n, n.tecnica, n.composicao, n.criatividade, n.dificuldade, n.impedido, n.rodada,
    row_number() over (partition by n.obra_id, n.jurado_chave order by n.criado_em desc, n.id desc) rk
  from concurso.notas n join jr on jr.jurado_chave = n.jurado_chave where n.edicao = 'concurso-tatuagem-2026' and not n.teste),
secs as (
  select 'jmeta' k, 1 o, concat_ws(',', to_char(now() at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'),
     (select count(*) from concurso.notas where edicao = 'concurso-tatuagem-2026' and not teste),
     (select count(*) from nt where rk = 1), (select count(*) from nt where rk = 1 and impedido), (select count(*) from jr),
     (select count(*) from jc), (select string_agg(distinct rodada::text, '/') from nt),
     (select to_char(max(criado_em) at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI') from concurso.notas where edicao = 'concurso-tatuagem-2026' and not teste),
     to_char((select juri_fim from concurso.edicoes where slug = 'concurso-tatuagem-2026') at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI')) t
  union all select 'jurados', 2, string_agg(n || ',' || translate(nome_publico, ',;', '  '), ';' order by n) from jr
  union all select 'juri', 3, string_agg(concat_ws(',', o.codigo, translate(ltrim(coalesce(i.instagram, ''), '@'), ',;#', '   '), jc.pos, jc.media,
        jc.crit->>0, jc.crit->>1, jc.crit->>2, jc.crit->>3,
        (select string_agg(concat_ws('/', nt.tecnica, nt.composicao, nt.criatividade, nt.dificuldade), '|' order by nt.n) from nt where nt.obra_id = jc.obra_id and nt.rk = 1)),
      ';' order by jc.pos)
    from jc join concurso.obras o on o.id = jc.obra_id join concurso.inscricoes i on i.id = o.inscricao_id
  union all select 'perfis', 4, string_agg(concat_ws('|', o.codigo, translate(coalesce(i.credito_nome, ''), '|;', '  '), ltrim(coalesce(i.instagram, ''), '@'),
        translate(coalesce(i.cidade, ''), '|;', '  '), coalesce(i.uf, ''), translate(coalesce(o.estilo, ''), '|;', '  '), coalesce(i.avatar_path_publico, ''),
        (select string_agg(f.path_publico, ' ' order by f.n) from concurso.fotos f where f.obra_id = o.id and f.path_publico is not null and f.publico_apagado_em is null)), ';' order by o.codigo)
    from concurso.obras o join concurso.inscricoes i on i.id = o.inscricao_id where o.edicao = 'concurso-tatuagem-2026' and o.codigo in ('OB-0015', 'OB-0023', 'OB-0032')
)
select k, md5(t) m, length(t) n, t from secs order by o;
