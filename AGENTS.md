# Guia de contribuição

## Objetivo

Este é um site estático e acessível que apresenta ferramentas para professores. Priorize linguagem simples, fluxos claros e funcionamento em celular.

## Estrutura

- `index.html`: página inicial.
- `ferramentas/`: páginas de cada recurso.
- `style.css`: estilos globais da página inicial e componentes principais.
- `detalhes.css`: estilos das páginas de ferramentas.
- `site.css`: componentes compartilhados, como rodapé, modais e controles fixos.
- `script.js`: apenas melhorias interativas; conteúdo essencial deve permanecer no HTML.
- `assets/`: imagens usadas pelo site.

## Regras de implementação

- Use HTML semântico e mantenha um único `h1` em cada página.
- Não use JavaScript para inserir conteúdo necessário para navegação, contato ou instruções.
- Prefira CSS a estilos criados em JavaScript.
- Todo link externo aberto em outra aba deve usar `target="_blank"` e `rel="noopener"`.
- Imagens informativas devem ter texto alternativo em português e usar carregamento tardio quando não estiverem no topo.
- Elementos interativos precisam funcionar com teclado, ter foco visível e rótulo acessível.
- Preserve `prefers-reduced-motion` e os controles de contraste e tamanho do texto.
- Evite dependências ou frameworks sem uma necessidade comprovada.
- Não inclua chaves, tokens, dados de alunos ou informações pessoais em arquivos versionados.

## Antes de concluir

1. Execute `npm run check`.
2. Confira a página inicial e as três páginas de ferramentas em tela pequena.
3. Teste navegação por Tab, modal de imagem, menu móvel e botão de apoio.
4. Confirme que links, imagens e textos de contato continuam corretos.
