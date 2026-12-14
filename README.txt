COIMBRA ALVES BJJ
=================

PAINEL LOCAL

1. Na pasta do projeto, execute python -m http.server 8000.
2. Abra http://localhost:8000/faixapreta/ para editar e http://localhost:8000/
   para ver a prévia. Use o mesmo navegador, endereço e porta.
3. Confirme cada edição para guardar o rascunho. Clique em Publicar na prévia
   para atualizar a prévia. As outras abas do mesmo endereço recebem a revisão.

Os rascunhos e a prévia são guardados no navegador, por endereço e porta.
Use o botão Ver site no painel para abrir a prévia. Para atualizar o site
público, clique primeiro em Publicar na prévia e depois em Exportar para
hospedagem. O arquivo conteudo-publicado.json leva o conteúdo publicado na
prévia, incluindo os vídeos enviados pelo painel. Gere e publique os
ficheiros estáticos conforme os passos abaixo.

PUBLICAÇÃO COM SUPABASE
=======================

O painel guarda imagens e vídeos públicos no bucket site-photos do Supabase
Storage e publica apenas os endereços desses ficheiros no banco de dados.
Execute as migrações de supabase/migrations em ordem. O bucket é público para
permitir a exibição no site; apenas contas cadastradas em site_admins podem
enviar ficheiros. Ao publicar um rascunho antigo, o painel transfere as mídias
incorporadas para o Storage e mantém o rascunho recuperável até concluir.

SEO TÉCNICO, PUBLICAÇÃO E GOOGLE
================================

Este projecto continua a usar o HTML, CSS, JavaScript e o painel existentes.
A versão SEO é gerada como HTML estático, com páginas de entrada independentes
e navegação por links reais. A versão de pré-visualização usa noindex. O modo
de produção só é gerado depois de indicar o domínio HTTPS oficial.

1. Configuração e geração

- Em seo.json, preencha site_url com o domínio HTTPS principal, sem caminho.
  Se existirem domínios alternativos reais, liste-os em aliases. Informe a
  morada completa, código postal, região, telefone, WhatsApp, e-mail, horário,
  Instagram, ligação oficial do Maps e coordenadas verificadas, quando existirem.
  opening_hours aceita uma lista de objetos com dayOfWeek, opens e closes
  (por exemplo, dias Schema.org em inglês e horas no formato HH:MM).
- Mantenha os dados de seo.json e do Perfil da Empresa coerentes.
- Para pré-visualizar, execute: python scripts/build_site.py --output dist-preview
- Para produção, execute:
  python scripts/build_site.py --production --output dist --snapshot conteudo-publicado.json
  A saída deve ser uma pasta nova ou vazia. Publique somente essa pasta na
  raiz do domínio. Python 3.10 ou superior, sem dependências de terceiros.
- Use URLs públicas HTTPS para mídias vinculadas por endereço. A página
  pública mostra o conteúdo do build para todos os visitantes. Repita a
  exportação, o build e a publicação quando atualizar o conteúdo.

2. Hospedagem

- Vercel pelo GitHub: importe este repositório com o preset Other. O arquivo
  vercel.json já define o build e a pasta pública dist. Mantenha as variáveis
  de sistema da Vercel disponíveis no build para usar o domínio automático
  quando site_url estiver vazio. Os deploys de prévia usam noindex.
- O build inclui conteudo-publicado.json automaticamente quando esse arquivo
  está na raiz. Para levar os cadastros do navegador à Vercel pelo GitHub,
  exporte pelo painel e inclua o JSON com os arquivos enviados ao repositório.
- Lovable: em Import project to Lovable, escolha Upload code e envie
  coimbra-alves-lovable.zip. O Lovable reconstrói o projeto durante a importação.
  Confira a página principal, /faixapreta/ e os dados na prévia do Lovable.

- Configure o domínio principal, o certificado TLS e o redirecionamento
  permanente de HTTP para HTTPS e dos aliases para o domínio principal.
  O gerador emite _redirects para Netlify. Noutros serviços, reproduza as
  regras no servidor ou CDN. Ative os index.html de diretório e associe o
  404.html aos pedidos inexistentes com estado HTTP 404.
- Confirme que /, /contactos/, /noticias/, /sitemap.xml e /robots.txt abrem
  por HTTPS. Cada página pública deve responder 200 no endereço canónico.
  Verifique os redirecionamentos 301 no serviço efetivamente usado.
- /faixapreta/ fica fora do sitemap. O painel guarda os dados no navegador.
- Ative Brotli ou gzip no alojamento. As imagens de partilha, o favicon e
  o ícone Apple usam a identidade visual existente. O vídeo e o efeito
  animado continuam disponíveis. Faça medições reais de LCP, INP e CLS
  após publicação e use os dados observados para os próximos ajustes.

3. Search Console e Perfil da Empresa

1) Na Search Console, adicione uma propriedade do tipo Domínio, com o nome
   do domínio sem https, copie o TXT exato apresentado e publique-o no
   painel DNS, no nome indicado pelo Google. Volte e selecione Verificar.
   Se utilizar propriedade de prefixo de URL e o método tag HTML, indique
   apenas o conteúdo real da tag em google_verification, no seo.json.
   https://support.google.com/webmasters/answer/9008080
2) Em Sitemaps, envie sitemap.xml da versão HTTPS oficial e confirme se o
   Google conseguiu ler o arquivo. https://support.google.com/webmasters/answer/7451001
3) Em Inspeção de URL, teste a página inicial, Contactos, Professores e
   uma notícia canónica. Use Solicitar indexação nas páginas prioritárias.
   https://support.google.com/webmasters/answer/12482179
4) No Google Maps, reivindique o Perfil da Empresa existente ou adicione
   o estabelecimento se ainda não existir. Conclua a verificação pelo método
   apresentado e, em Editar perfil, informe o domínio oficial em Website.
   Use o mesmo nome, morada, telefone, categoria adequada e horários do site.
   https://support.google.com/business/answer/2911778/
   https://support.google.com/business/answer/3039617
5) Acompanhe impressões, cliques, consultas e páginas em Desempenho na
   Pesquisa. Compare termos locais como «jiu-jitsu em Coimbra» e
   «Coimbra Alves BJJ». Use o Desempenho do Perfil da Empresa para acompanhar
   interações no Maps e o relatório de Core Web Vitals para a experiência real.

Checklist de entrega
- Implementado: metadados por rota, canonical e Open Graph/X na versão
  de produção, JSON-LD, sitemap, robots.txt, 404 e regras de redirecionamento.
- Implementado: informações locais confirmadas (nome, desporto, Coimbra,
  Portugal), ligações para contactos e Maps, ícones e carregamento de imagens.
- Confirmar antes da publicação: domínio e alojamento, morada e contactos
  oficiais, dados estruturados, cobertura de indexação e medidas reais de
  desempenho. O projeto ainda não contém esses dados comerciais completos.


INSTAGRAM NA GALERIA
====================

Seleção manual: no painel, abra Galeria → Adicionar e cole o endereço HTTPS
de uma publicação pública ou Reel no campo de Instagram. A imagem de capa é
opcional. Pode enviar também um vídeo MP4 ou WebM para usar como prévia.
O cartão inteiro abre a publicação no Instagram. Envie uma imagem de capa ou
um vídeo original para os cartões cadastrados por link. Sem mídia disponível,
o cartão mantém o link para a publicação. O feed automático utiliza as capas
fornecidas pela API da Meta para a conta conectada.
Guarde o rascunho e publique. Em Fale conosco, cadastre o nome de utilizador
oficial para habilitar o botão Seguir no Instagram.

CADASTROS ATUAIS
- Em Fale conosco, informe o número do WhatsApp. O painel mostra um botão de
  teste quando o endereço é válido. Publique para actualizar o link de contacto
  e o destino das encomendas da Loja.
- Em Loja → Editar, use os conjuntos de tamanhos ou adicione e retire tamanhos
  individualmente. Produtos antigos com tamanhos separados por linha são
  reconhecidos pelo novo editor.
- O site e o painel deixam de carregar os registos fictícios conhecidos.
  A publicação local guarda os dados neste navegador.
