COIMBRA ALVES BJJ — v4

BJJ COIMBRA — SISTEMA DE GESTÃO / v2
====================================

ARQUIVOS
index.html           Site público, baseado na versão final Theme Header.
admin/index.html     Painel de administração responsivo.
admin/admin.js       Lógica do painel.
config.js            Configuração da conexão à nuvem.
data.js              Camada de persistência e sincronização.
schema.sql           Banco, autenticação/autorização, histórico e Storage.
admin-drafts.sql     Migração de rascunhos para um banco já instalado.
media-storage.sql    Migração reaplicável do bucket e diagnóstico de mídia.

1. TESTAR LOCALMENTE
Extraia o ZIP. Para o site e o painel compartilharem o armazenamento local,
abra um terminal na pasta BJJ-Coimbra-Sistema e execute:
    python -m http.server 8000
Abra http://localhost:8000/admin/ e http://localhost:8000/ no mesmo navegador.
No modo local não existe login real. Edite um cadastro, salve no rascunho e
clique em Publicar alterações. O site local recebe o novo conteúdo ao atualizar
ou ao receber o evento de armazenamento da outra aba. Rascunhos e publicações locais ficam no IndexedDB do navegador. Dados da versão anterior são lidos automaticamente e substituídos após a próxima gravação bem-sucedida. Não publique o modo local
na internet como se fosse produção. O banco começa vazio ao configurar a nuvem.

2. ATIVAR O BANCO EM PRODU??O

1) O respons?vel pela academia deve criar ou selecionar o projeto na organiza??o
   da academia no Supabase. O plano Pro n?o pausa por inatividade e inclui
   backups di?rios do banco com reten??o de 7 dias. Indisponibilidades podem
   ocorrer. Confira pre?o e condi??es antes de contratar.
   https://supabase.com/pricing
   https://supabase.com/kb/faqs/platform/free-project-pausing

2) Abra o SQL Editor. Num projeto novo, execute schema.sql uma vez. Num projeto
   que j? usa este sistema, fa?a uma c?pia de seguran?a e execute admin-drafts.sql
   e media-storage.sql antes de publicar a vers?o atualizada do painel. Esses
   scripts preservam os cadastros, rascunhos e arquivos existentes.
   Se a Data API exigir exposi??o expl?cita, habilite site_state, site_drafts,
   site_history e as fun??es is_coimbra_admin, publish_site e coimbra_media_status.
   Confirme que site_state est? na publica??o Realtime supabase_realtime.

3) Em Authentication, desative o cadastro p?blico e as sess?es an?nimas.
   Em Authentication > Users, crie uma conta individual para cada gestor,
   com e-mail verificado e senha exclusiva. Ative MFA na conta do Supabase
   que administra o projeto. No SQL Editor, autorize cada gestor pelo UUID:

   insert into public.admin_members (user_id)
   values ('SUBSTITUA-PELO-UUID-DO-USUARIO')
   on conflict (user_id) do nothing;

   Para revogar o acesso de um gestor, remova seu UUID de admin_members.
   https://supabase.com/docs/guides/auth/general-configuration
   https://supabase.com/docs/guides/security/production-checklist

4) Copie a Project URL HTTPS e a chave sb_publishable_ dos dados de conex?o
   do projeto. Preencha url e publishableKey em config.js. Guarde a senha do
   banco e as chaves secret/service_role fora do c?digo e da hospedagem.
   Se j? houver cadastros no modo local, eles continuam no navegador de origem.
   Registre o conte?do e guarde os arquivos originais antes de trocar a
   conex?o. A ativa??o come?a com um banco vazio em projetos novos. Recrie os
   cadastros e envie novamente as m?dias locais pelo painel conectado.
   https://supabase.com/docs/guides/getting-started/api-keys

5) Para testar, execute python -m http.server 8000 e abra
   http://localhost:8000/admin/. Confirme que aparece Nuvem. Clique em
   Verificar Storage e confirme que o limite global ? de pelo menos 20 MB.
   Crie um registro, aguarde a confirma??o do rascunho e abra o painel em outro
   navegador com a mesma conta. Confira o rascunho, publique e veja o resultado
   no site em uma janela privada. Repita com edi??o e exclus?o. Teste tamb?m
   uma foto e um v?deo. Use dois navegadores para confirmar que uma edi??o de
   rascunho desatualizada ? rejeitada. Entre com uma conta de teste sem
   autoriza??o e confira que o painel a bloqueia.

6) Configure o dom?nio em seo.json, gere a sa?da com
   python scripts/build_site.py --production --output dist
   e publique a pasta dist na hospedagem HTTPS. O painel fica em /admin/.
   Repita os testes de login, salvamento e publica??o no dom?nio real.

7) Confira os backups no Dashboard e mantenha uma c?pia separada dos arquivos
   de site-photos, pois o backup do banco guarda os metadados do Storage.
   Teste a restaura??o em ambiente separado. Ao excluir uma m?dia pelo painel,
   sua refer?ncia sai da pr?xima publica??o. O arquivo continua dispon?vel no
   Storage para revis?es antigas. Remova-o pelo Dashboard se a exclus?o f?sica
   for necess?ria, considerando o impacto sobre essas revis?es.
   https://supabase.com/docs/guides/platform/backups

3. PUBLICAR O SISTEMA
Hospede o conteúdo integral da pasta em uma hospedagem estática HTTPS, mantendo
os caminhos relativos. Ex.: serviço de hospedagem estática com domínio da academia.
Site público: / ; painel: /admin/ . A proteção real fica no Supabase, não no URL.
Faça login, cadastre os dados oficiais e publique. O ranking é calculado por
medalhas (padrão da versão original), pontos ou ordem manual. A ordem manual usa
os números inseridos nos alunos e deixa quem tem posição 0 no fim.
O site escuta alterações de publicação via Supabase Realtime e recarrega a rota
atual quando há nova revisão; também consulta a revisão a cada 20 segundos como
alternativa. O botão de guardar no rascunho salva as alterações na nuvem por
conta administrativa e o painel recupera esse rascunho em outra sessão se a
revisão publicada continuar a mesma. Clique em Publicar alterações para
atualizar o site público. A publicação detecta conflitos de revisão.

Cadastros aceitam campos em branco. Um campeonato sem medalhas fica no
histórico, com a galeria e demais informações que tiverem sido cadastradas.
Em Fale conosco, edite o título, o texto, o telefone, WhatsApp, endereço,
horários, e-mail e Instagram. Os canais vazios ficam ocultos no site.
Fotos e vídeos podem ser enviados para a galeria geral ou para um campeonato.
Limites por arquivo: 5 MB para imagem e 20 MB para vídeo MP4/WebM. A prévia
local guarda os vídeos no IndexedDB do navegador. Site e painel devem abrir
na mesma origem para partilhar os arquivos. Na nuvem, os vídeos são guardados
no Supabase Storage. Também é possível cadastrar links HTTPS diretos.
Envios na nuvem acima de 6 MB são feitos em partes pelo protocolo TUS,
com indicação de progresso e novas tentativas durante o envio.

4. SEGURANÇA E OPERAÇÃO
Use somente dados públicos autorizados, sem documentos, contatos pessoais de
alunos ou outras informações privadas. Obtenha autorização para fotos, inclusive
dos responsáveis legais quando aplicável. O bucket de fotos é público: um envio
já cria uma URL pública, mesmo antes da publicação. Remover uma foto do painel
retira sua referência do site, mas não exclui o arquivo físico do Storage;
um administrador do projeto pode limpar arquivos não usados pelo Dashboard.
Rascunhos só podem ser lidos e alterados pelo respetivo administrador, e ficam
fora da publicação Realtime. Visitantes leem apenas site_state. Escritas
públicas passam pela função publish_site, que exige autorização administrativa
e a revisão vigente. O histórico privado registra o autor e a revisão.
O histórico conserva snapshots privados de publicações; não é backup completo.
O painel mostra as revisões; restauração e gestão de usuários ainda são feitas
pelo responsável no Supabase. A arquitetura usa um documento JSON de até 2 MB
no banco (imagens reais ficam no Storage). Em projetos maiores, recomenda-se
migrar para tabelas relacionais por entidade e implementar auditoria adicional.

5. VALIDAÇÃO ANTES DE LIBERAR
Teste com um administrador autorizado e uma conta NÃO autorizada: visitantes
podem ler dados publicados, mas não publicar, carregar fotos ou ler histórico.
Teste login, logout, upload, publicação concorrente, Realtime em dois aparelhos,
permissões RLS e recuperação de dados. Faça backup e configure os dados de contato.
Nesta entrega, os testes locais de cadastro, medalhas, ranking, publicação e
leitura no site foram feitos com Chromium e armazenamento simulado, pois a
navegação direta foi bloqueada. Não foi executado o SQL em uma conta Supabase
real e nenhuma hospedagem, domínio ou autenticação de produção foi configurada.

5. FERRAMENTAS DO ADMIN V2
- Editor de mídia: proporção, zoom, arrastar/posicionar, giro 90 graus, brilho, contraste e exportação JPEG. Imagens externas só podem ser editadas se o servidor permitir CORS; caso contrário, envie o arquivo original.
- Prévia de aluno/professor (frente e verso), galeria e campeonato. A prévia representa o card, não é uma reprodução exata de todos os estilos do site.
- Medalhas podem ser editadas no cadastro de aluno ou no campeonato; são os mesmos resultados.
- Excluir do ranking mantém o cadastro e histórico, mas remove do pódio/classificação. Excluir aluno remove também seus resultados nos campeonatos; excluir campeonato elimina seus resultados. O ranking recalcula.
- Desfazer exclusão restaura todo o rascunho anterior à última exclusão; alterações posteriores são descartadas após confirmação. Só está disponível antes de publicar/recarregar.
- As alterações no rascunho não são públicas até clicar em Publicar alterações. O modo local é para teste; a nuvem depende da configuração e validação do Supabase.
- O SQL é para projeto novo. Se já executou v1, não execute o schema novamente; peça ao responsável pela infraestrutura para migrar a função publish_site. O campo rankHidden é opcional no JSON, portanto não exige migração de tabela.


ATUALIZAÇÃO V4
- Modelo público anterior preservado; logotipos PNG em assets.
- Classificação por categoria Masculino/Feminino, geral e por medalha. Atletas sem categoria não entram nas classificações; defina no cadastro.
- Ranking geral respeita o critério configurado. Ranking por medalha só inclui atletas com aquela medalha; desempate por total, pontos e nome.
- A chave local da v2 foi mantida; registros existentes sem categoria precisam ser classificados no painel. A v3 simplificada usava outra estrutura e não é importada automaticamente.
- O SQL da v2 permanece compatível (payload JSONB). Configure Supabase antes de publicação real e valide as permissões.
- Use o ZIP em um servidor HTTP para que site e admin compartilhem a mesma origem. Os HTML avulsos são para prévia; armazenamento file:// não tem garantia de compartilhamento.


Atualização v5: logo recortada do arquivo enviado pelo usuário, convertida para PNG com fundo transparente e alinhada à animação do cabeçalho.

V6: símbolo dourado em PNG transparente no cabeçalho e favicon; logotipo original nas demais áreas.

V7: gráfico de quantidade por todas as 20 faixas, catálogo compartilhado com painel. Fotos sem filtros de cor; cards 3:4; galeria com proporção original por padrão, recorte opcional. Imagens do editor redimensionadas para limitar uso de armazenamento.

V8: gráfico vertical por faixa, navegação de quatro links no topo com expansão durante a rolagem, indicador animado de mouse. Fonte Inter/sans-serif; fonte da referência não verificada.

V9: navegação de largura intrínseca, expansão progressiva real, indicador central de mouse, gráfico vertical com animação de entrada e navegação lateral. Manrope via Google Fonts, com fallback local; a fonte original da referência não pôde ser confirmada.

V10: gráfico sem legenda duplicada, apenas faixas com alunos; wordmark restrito à abertura e início.

V12: interface de upload com arrastar/soltar, título e legenda opcionais da galeria. Instalação nova inicia sem cadastros fictícios. Cadastros publicados anteriormente no mesmo navegador/origem são preservados. Para compartilhar dados localmente, sirva ambos os HTMLs pela mesma origem HTTP (por exemplo, python -m http.server 8000 na pasta extraída). Supabase requer configuração e testes reais.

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
- O painel continua a gerir os contactos e o conteúdo. Mantenha os dados em
  seo.json, no painel e no Perfil da Empresa coerentes. A configuração serve
  para gerar HTML e JSON-LD. O conteúdo publicado no painel tem prioridade
  na interface quando o site está conectado.
- Para pré-visualizar, execute: python scripts/build_site.py --output dist-preview
- Para produção, execute: python scripts/build_site.py --production --output dist
  A saída deve ser uma pasta nova ou vazia. Publique somente essa pasta na
  raiz do domínio. Python 3.10 ou superior, sem dependências de terceiros.
- Para gerar páginas próprias de notícias e campeonatos, exporte o objeto
  público payload de site_state (id = 1) e passe --snapshot caminho-do-arquivo.json.
  Use apenas dados autorizados para publicação. A versão estática usa a cópia
  de conteúdos no carregamento local ou em caso de indisponibilidade da nuvem.
  Repetir a geração após publicar, alterar ou retirar artigos e campeonatos
  mantém os metadados, as URLs e o sitemap atualizados. Novas publicações
  sem uma nova geração continuam acessíveis pelo mecanismo de navegação
  existente, sem página canónica dedicada. Exemplos são excluídos da produção.

2. Hospedagem

- Configure o domínio principal, o certificado TLS e o redirecionamento
  permanente de HTTP para HTTPS e dos aliases para o domínio principal.
  O gerador emite _redirects para Netlify. Noutros serviços, reproduza as
  regras no servidor ou CDN. Ative os index.html de diretório e associe o
  404.html aos pedidos inexistentes com estado HTTP 404.
- Confirme que /, /contactos/, /noticias/, /sitemap.xml e /robots.txt abrem
  por HTTPS. Cada página pública deve responder 200 no endereço canónico.
  Verifique os redirecionamentos 301 no serviço efetivamente usado.
- /admin/ tem noindex e fica fora do sitemap. Mantenha a autenticação do
  Supabase configurada para gestão em produção. A diretiva de indexação
  não substitui a autenticação. O robots.txt permite que o Google leia a
  diretiva noindex do painel e os recursos públicos.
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

Feed automático: use uma conta profissional do Instagram autorizada no
Instagram Login da Meta. Configure os segredos INSTAGRAM_ACCESS_TOKEN e
INSTAGRAM_USER_ID no projeto Supabase. INSTAGRAM_GRAPH_VERSION é opcional.
Nunca coloque o token no config.js, no painel público ou em ficheiros
publicados. A função pública expõe apenas as capas, vídeos públicos, títulos e links das
publicações recentes da conta configurada.

No projeto Supabase, publique a função com:
  supabase functions deploy instagram-feed --no-verify-jwt

O endpoint é público para que a galeria possa ser consultada sem autenticação.
Depois de testar a função no projeto, altere instagramFeed para true em
config.js e publique o site. Na geração estática de SEO, gere novamente a pasta
de saída para copiar a configuração atualizada. Se a Meta não devolver
resultados válidos, a galeria pode continuar a mostrar os links adicionados
pelo painel. Renove o token de acordo com a validade definida na Meta.

Referência oficial da Meta:
https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started

CADASTROS ATUAIS
- Em Fale conosco, informe o número do WhatsApp. O painel mostra um botão de
  teste quando o endereço é válido. Publique para actualizar o link de contacto
  e o destino das encomendas da Loja.
- Em Loja → Editar, use os conjuntos de tamanhos ou adicione e retire tamanhos
  individualmente. Produtos antigos com tamanhos separados por linha são
  reconhecidos pelo novo editor.
- O site e o painel deixam de carregar os registos fictícios conhecidos.
  A próxima publicação grava a versão limpa no backend configurado.
