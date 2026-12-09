-- Concurso Pure Black · CORUN × Amorin: consulta ÚNICA que gera todos os números da frente e do relatório técnico da obra OB-0032.
-- Só leitura. Banco da casa (corun-revolution), esquema concurso, edição 'concurso-tatuagem-2026'.
-- Como usar: rodar, copiar cada linha (k, t) para dados.js e conferir o md5 de cada seção com
--   node CLAUDE_conferir_dados_da_pagina.mjs   (tem de dizer OK em todas as seções).
-- Nenhuma seção devolve IP real, conta ou e-mail: rede e aparelho saem só com os 8 primeiros caracteres do código embaralhado;
-- o bloco da operadora sai só com os 2 primeiros números do endereço.
with v as materialized (
  select v.id, v.obra_id, v.votante_chave, v.criado_em, v.criado_em at time zone 'America/Sao_Paulo' sp,
    (select e.ip_hmac from concurso.eventos e where e.edicao = v.edicao and e.tipo = 'voto' and e.obra_id = v.obra_id and e.criado_em = v.criado_em limit 1) ip,
    (select s.device_id from concurso.sessoes s where s.edicao = v.edicao and s.sujeito_chave = v.votante_chave and s.papel = 'votante'
       and s.criado_em <= v.criado_em order by s.criado_em desc limit 1) dev
  from concurso.votos v where v.edicao = 'concurso-tatuagem-2026'),
art as materialized (
  select distinct o.id obra_id, s.ip_hmac ip from concurso.obras o join concurso.inscricoes i on i.id = o.inscricao_id
  join concurso.sessoes s on s.edicao = o.edicao and s.papel = 'tatuador' and s.sujeito_chave = i.pessoa_chave
  where o.edicao = 'concurso-tatuagem-2026' and not o.teste),
x as materialized (
  select v.*, o.codigo, count(*) over (partition by v.obra_id, v.ip) n_ip, count(*) over (partition by v.obra_id, v.dev) n_dev,
    exists (select 1 from art a where a.obra_id = v.obra_id and a.ip = v.ip) ip_art
  from v join concurso.obras o on o.id = v.obra_id),
jc as materialized (
  select (j->>'obra_id')::uuid obra_id, (j->>'posicao')::int pos, j->>'media' media
  from jsonb_array_elements(concurso.juri_calcular('concurso-tatuagem-2026')) j),
alvo as materialized (
  select x.*, (select r.ip from concurso.registros_acesso r where r.edicao = 'concurso-tatuagem-2026' and r.acao = 'votar' and r.ocorrido_em = x.criado_em limit 1) ipraw
  from x where x.codigo = 'OB-0032'),
redes as materialized (
  select ip, count(*) n, count(distinct dev) devs, min(sp) ini, max(sp) fim, bool_or(ip_art) art, max(n_dev) maior_dev,
    row_number() over (order by count(*) desc, min(sp)) rk,
    max(case when family(ipraw) = 4 then split_part(host(ipraw), '.', 1) || '.' || split_part(host(ipraw), '.', 2) end) bloco
  from alvo where n_ip >= 10 group by ip),
al0 as (
  select a.*, coalesce((select r.rk from redes r where r.ip = a.ip), 0)::int rede, min(a.sp) over (partition by a.dev) dev_ini from alvo a),
al as materialized (
  select al0.*, dense_rank() over (order by dev_ini, dev) devn,
    extract(epoch from sp - lag(sp) over (partition by rede order by sp, id)) gap_rede,
    extract(epoch from sp - lag(sp) over (partition by dev order by sp, id)) gap_dev
  from al0),
ob as materialized (
  select x.obra_id, x.codigo, count(*) votos, count(distinct ip) ips, count(distinct dev) devs,
    count(*) filter (where n_ip >= 10) g10, count(*) filter (where n_dev >= 3) d3, count(*) filter (where n_ip >= 10 or n_dev >= 3) uni,
    count(*) filter (where ip_art) art, count(*) filter (where sp >= '2026-12-07') u3,
    count(*) filter (where ip is null) sem_ip, count(*) filter (where dev is null) sem_dev
  from x group by 1, 2),
secs as (
  select 'meta' k, 1 o, concat_ws(',',
      to_char(now() at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'),
      case when now() > (select votacao_fim from concurso.edicoes where slug = 'concurso-tatuagem-2026') then 1 else 0 end,
      (select count(*) from v), (select count(distinct ip) from v), (select count(distinct dev) from v),
      (select sum(sem_ip) from ob), (select sum(sem_dev) from ob),
      coalesce((select to_char(hora at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI') || ',' || total || ',' || hash_encadeado
         from concurso.votos_snapshot where edicao = 'concurso-tatuagem-2026' order by hora desc limit 1), ',,'),
      coalesce((select versao || ',' || hash from concurso.textos where edicao = 'concurso-tatuagem-2026' and tipo = 'regulamento' and vigente limit 1), ','),
      coalesce((select o.codigo from jc join concurso.obras o on o.id = jc.obra_id where jc.pos = 1 limit 1), ''),
      (select count(*) from concurso.votos_anulados where edicao = 'concurso-tatuagem-2026'),
      (select count(distinct votante_chave) from v)) t
  union all
  select 'obras', 2, string_agg(concat_ws(',', ob.codigo, translate(ltrim(coalesce(i.instagram, ''), '@'), ',;#', '   '),
      translate(coalesce(i.cidade, '') || '/' || coalesce(i.uf, ''), ',;#', '   '),
      ob.votos, ob.ips, ob.devs, ob.g10, ob.d3, ob.uni, ob.art, ob.u3, coalesce(jc.media, '0'), coalesce(jc.pos, 0)),
      ';' order by ob.votos desc, jc.media::numeric desc nulls last, ob.codigo)
    from ob join concurso.obras o on o.id = ob.obra_id join concurso.inscricoes i on i.id = o.inscricao_id left join jc on jc.obra_id = ob.obra_id
  union all
  select 'redes', 3, string_agg(concat_ws(',', left(r.ip, 8), r.n, r.devs, to_char(r.ini, 'DD/MM HH24:MI'), to_char(r.fim, 'DD/MM HH24:MI'),
      r.art::int, r.maior_dev, (select count(*) from x where x.ip = r.ip and x.codigo <> 'OB-0032'),
      coalesce((select round(percentile_cont(0.5) within group (order by gap_rede)) from al where al.rede = r.rk and gap_rede is not null), 0),
      (select count(*) from al where al.rede = r.rk and gap_rede <= 120), coalesce(r.bloco, '')), ';' order by r.rk)
    from redes r
  union all
  select 'resto', 4, concat_ws(',', count(*), count(distinct ip), count(distinct dev)) from al where rede = 0
  union all
  select 'dias', 5, string_agg(concat_ws(',', a.d, a.c, coalesce(b.g, 0), coalesce(b.e, 0)), ';' order by a.d)
    from (select to_char(sp, 'DD') d, count(*) c from v group by 1) a
    left join (select to_char(sp, 'DD') d, count(*) filter (where rede > 0) g, count(*) filter (where rede = 0) e from al group by 1) b on b.d = a.d
  union all
  select 'horas', 6, string_agg(concat_ws(',', h, g, e), ';' order by h)
    from (select to_char(sp, 'DDHH24') h, count(*) filter (where rede > 0) g, count(*) filter (where rede = 0) e from al group by 1) q
  union all
  select 'aparelhos', 7, string_agg(concat_ws(',', rede, devn, left(dev, 8), contas, to_char(ini, 'DD/MM HH24:MI'), to_char(fim, 'DD/MM HH24:MI'), minutos, mediana, nredes),
      ';' order by contas desc, ini)
    from (select max(rede) rede, devn, dev, count(*) contas, min(sp) ini, max(sp) fim, round(extract(epoch from max(sp) - min(sp)) / 60) minutos,
            coalesce(round(percentile_cont(0.5) within group (order by gap_dev)), 0) mediana, count(distinct ip) nredes
          from al group by devn, dev having count(*) >= 3) q
  union all
  select 'artredes', 8, string_agg(concat_ws(',', left(q.ip, 8), q.sessoes, to_char(q.ini, 'DD/MM HH24:MI'), to_char(q.fim, 'DD/MM HH24:MI'),
      (select count(*) from al where al.ip = q.ip)), ';' order by q.ini)
    from (select s.ip_hmac ip, count(*) sessoes, min(s.criado_em at time zone 'America/Sao_Paulo') ini, max(s.criado_em at time zone 'America/Sao_Paulo') fim
          from concurso.obras o join concurso.inscricoes i on i.id = o.inscricao_id
          join concurso.sessoes s on s.edicao = o.edicao and s.papel = 'tatuador' and s.sujeito_chave = i.pessoa_chave
          where o.edicao = 'concurso-tatuagem-2026' and o.codigo = 'OB-0032' group by 1) q
  union all
  select 'L' || to_char(sp, 'DD'), 10, string_agg(to_char(sp, 'HH24MISS') || '.' || rede || '.' || devn, ';' order by sp, id) from al group by 1
)
select k, md5(t) m, length(t) n, t from secs order by o, k;
