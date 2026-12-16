# Melhorias na Rotina Docente

Melhorias na Rotina Docente é um projeto pessoal de Lucas Palma Stabile que reúne ferramentas gratuitas e independentes, criadas a partir de necessidades do cotidiano docente. A proposta é reduzir tarefas repetitivas de organização, planejamento e acompanhamento dos estudantes.

O site é uma página estática, sem framework ou processo de compilação. Está publicado em [melhorias-rotina-docente.onrender.com](https://melhorias-rotina-docente.onrender.com/).

> As ferramentas não possuem vínculo oficial com a Secretaria da Educação ou com qualquer órgão governamental.

## Recursos

- **Códigos de automação para páginas escolares:** recursos Tampermonkey que acrescentam melhorias à Sala do Futuro e à plataforma Educação Profissional, usadas por docentes da rede estadual paulista. A página inclui instalação, permissões, atualização e exemplos ilustrados.
- **Pendências de atividades:** organiza relatórios de conclusão da Educação Profissional para ajudar a identificar o que ainda precisa de acompanhamento. [Abrir ferramenta](https://pendencias-atividades.onrender.com/).
- **Planejamento semanal:** auxilia a organizar uma base de planejamento para o Ensino Médio Técnico. [Abrir ferramenta](https://automatizar-planejamento-de-aula.onrender.com/).

## Estrutura

```text
.
├── assets/                 # Imagens, vídeos, ícones e QR code
├── ferramentas/            # Páginas de apresentação dos recursos
├── scripts/check-site.mjs  # Verificações estáticas do projeto
├── AGENTS.md               # Diretrizes de contribuição e manutenção
├── index.html              # Página inicial
├── style.css               # Estilos da página inicial
├── detalhes.css            # Estilos das páginas de ferramentas
├── site.css                # Componentes compartilhados e acessibilidade
├── script.js               # Interações progressivas do site
├── package.json            # Comandos locais, sem dependências de runtime
└── LICENSE                 # Licença MIT
```

## Executar localmente

É possível abrir `index.html` diretamente no navegador. Para testar como um site servido localmente, use Python:

```bash
python -m http.server 8000
```

Depois, visite `http://localhost:8000`.

Se tiver Node.js 20 ou superior instalado, também pode iniciar o servidor com:

```bash
npm run serve
```

## Verificações

Com Node.js 20 ou superior, execute:

```bash
npm run check
```

O comando verifica a sintaxe do JavaScript, a estrutura básica das páginas HTML, textos alternativos e referências locais a arquivos.

## Acessibilidade e manutenção

As páginas usam HTML semântico, controles de contraste e tamanho de texto, foco visível, suporte a teclado, ampliação de imagens e respeito à preferência por movimento reduzido. O conteúdo essencial — incluindo navegação, instruções e contatos — permanece disponível no HTML mesmo quando o JavaScript está desativado.

Consulte [AGENTS.md](AGENTS.md) antes de alterar o projeto. Ele registra convenções de acessibilidade, segurança, estrutura e revisão.

## Licença e contato

O projeto está sob a licença MIT; consulte [LICENSE](LICENSE).

- GitHub: [github.com/Hilgo](https://github.com/Hilgo/)
- LinkedIn: [Lucas Palma Stabile](https://www.linkedin.com/in/lucas-palma-stabile)
- E-mail: [lucasstabile@professor.educacao.sp.gov.br](mailto:lucasstabile@professor.educacao.sp.gov.br)
