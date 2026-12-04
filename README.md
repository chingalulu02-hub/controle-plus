# CONTROLE+ — MVP | Fase 5 melhorada

Aplicação web progressiva (PWA) para gestão financeira e de stock de salões.

## Executar localmente
1. Abra esta pasta num terminal.
2. Execute `python -m http.server 8000`.
3. Abra `http://localhost:8000`.

Não abra o `index.html` directamente por `file://`: Service Worker e instalação PWA exigem HTTPS ou localhost.

## Publicar gratuitamente no GitHub Pages
1. Crie um repositório GitHub chamado `controle-plus` (público).
2. Carregue todos os ficheiros desta pasta para a raiz do repositório (o `index.html` deve ficar na raiz).
3. No repositório, entre em **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Seleccione a branch `main` e a pasta `/(root)`; clique em **Save**.
6. Aguarde a publicação e abra o endereço apresentado pelo GitHub Pages.

## Incluído
- Dashboard, finanças, stock, relatórios e definições.
- Gráficos Chart.js nos relatórios.
- Exportação e importação de backup JSON, com validação e reposição dos dados anteriores se a gravação falhar.
- Manifest PWA, ícones com wordmark (sem monograma isolado), cache do app shell e cache de recursos externos após primeira visita online.
- Indicador de estado de ligação.

## Limitações importantes
- Os dados ficam no LocalStorage do navegador/dispositivo. Não existe conta, servidor, base de dados remota ou sincronização entre dispositivos.
- GitHub Pages aloja apenas os ficheiros estáticos; não é backend.
- Chart.js, Lucide, Bootstrap e fontes são carregados por CDN. O Service Worker tenta guardar os recursos externos após a primeira utilização online; a primeira visita requer internet.
- Para actualizar o app depois de uma publicação, envie os novos ficheiros para a branch `main`. O Service Worker usa uma versão de cache nova para substituir a anterior.
- Antes de utilizar com dados reais, teste criação/edição/eliminação, backup/restauro e funcionamento offline no navegador de destino.
