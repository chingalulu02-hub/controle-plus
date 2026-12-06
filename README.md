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


## Actualização — atalhos de navegação e criação rápida
- Atalho de definições (engrenagem) no cabeçalho, disponível em ecrãs móveis e desktop.
- Navbar móvel reorganizada: Início, Stock, botão central +, Relatórios e Mais.
- O botão + abre uma folha de acções com Nova entrada e Nova saída; ambas reutilizam `transactionForm()` e a gravação existente.
- O menu Mais encaminha para Finanças e Definições.
- O Service Worker passou para `controle-plus-v3` para actualizar o cache da aplicação.

### Limites funcionais mantidos explícitos
- Definições actualmente implementadas: nome do salão, categorias financeiras e exportação/importação de backup JSON.
- Aparência continua acessível pelo botão de tema no cabeçalho.
- Notificações e conta/segurança ainda não têm implementação real; não foram adicionadas opções falsas.
- A aplicação continua a usar LocalStorage. A sincronização com Supabase e prevenção de duplicados numa sincronização futura não podem ser testadas nesta versão porque ainda não existe backend.

## Actualização UX/UI — Dashboard e alertas

- Dashboard reorganizado com saldo em destaque, indicadores mensais, resumo do stock e cinco movimentos recentes.
- Nome do salão apresentado como texto simples no cabeçalho, com truncagem para nomes longos.
- Atalho de notificações no cabeçalho e centro de alertas interno.
- Alertas locais de stock baixo e esgotado, com persistência e controlo de transições para evitar repetição em cada renderização.
- Reposição acima do mínimo permite gerar um novo alerta numa futura quebra do limite.
- Secção Stock distingue stock baixo de produtos esgotados.
- Definições organizadas em dados do salão, notificações, categorias, backups, aparência e estado actual de conta/segurança.
- Cache PWA actualizado para v4; incluído o ícone de 192 px referenciado pelo Service Worker.

### Limitações desta versão

- Os alertas são internos e locais; não existem push notifications nem servidor de notificações.
- Supabase, autenticação, sincronização multi-dispositivo e deduplicação no servidor ainda não estão implementados. O armazenamento actual continua a ser LocalStorage.
- O estado da aparência continua a ser controlado pelo botão de tema no cabeçalho.
- A aplicação não foi testada num dispositivo físico; os testes efectuados foram de sintaxe e lógica local.
