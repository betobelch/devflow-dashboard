<div align="center">

# DevFlow · Painel de projetos e tarefas

**Painel para desenvolvedores organizarem projetos e tarefas: estatísticas, atividade semanal, lista e Kanban, prioridades e prazos, tudo salvo no navegador.**

[![Demo ao vivo](https://img.shields.io/badge/demo-ao%20vivo-6366F1?style=flat-square)](https://betobelch.github.io/devflow-dashboard/)
![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Next.js](https://img.shields.io/badge/base-Next.js%20%2B%20shadcn%2Fui-000000?style=flat-square&logo=nextdotjs&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue?style=flat-square)](LICENSE)

🇧🇷 Português · [🇺🇸 English](README.en.md)

**[Abrir a demo](https://betobelch.github.io/devflow-dashboard/)** · entre com qualquer e-mail e senha (login simulado)

</div>

![Dashboard do DevFlow em tema escuro: cartões de projetos ativos, tarefas pendentes, progresso geral e concluídas, gráfico de atividade semanal e listas de projetos e tarefas](docs/dashboard.png)

> Protótipo de front-end: o login é simulado e os dados ficam no `localStorage` do navegador.

## O problema

Desenvolvedores freelancers e pequenos times costumam espalhar o trabalho entre um quadro Kanban, uma lista de
tarefas e anotações soltas. As ferramentas completas (Jira, ClickUp) são pesadas para quem só precisa saber o que está
atrasado, o que é prioridade e quanto falta para fechar cada projeto.

## A solução

Um painel leve, em tema escuro, com o essencial num só lugar:

- **Dashboard** com projetos ativos, tarefas pendentes, progresso geral e tarefas concluídas, gráfico de atividade da semana e listas de projetos e tarefas com criação rápida.
- **Projetos** com status (planejando, em andamento, concluído) e barra de progresso.
- **Tarefas** em **lista ou Kanban**, com prioridade (alta, média, baixa), prazo com destaque para atrasadas, filtros por prioridade e projeto, busca, edição e exclusão.
- **Notificações**, **configurações** (tema e preferências) e fluxo de **login e cadastro** simulado, com redirecionamento quando não há usuário.
- **Dados persistentes no navegador:** projetos, tarefas e preferências sobrevivem ao recarregar a página.

| | |
|---|---|
| ![Tarefas em lista com filtros, contadores e prioridades](docs/tasks.png) | ![Página de projetos](docs/projects.png) |

## Tecnologias

| Parte | O que foi usado |
|---|---|
| Interface que roda hoje | HTML, CSS e JavaScript puro, em `public/` (uma página por seção, estado em `localStorage`) |
| Base para a próxima versão | Next.js (App Router), TypeScript, Tailwind CSS e componentes shadcn/ui (Radix), já instalados em `app/` e `components/ui/` |
| Hospedagem da demo | GitHub Pages |

## Resultado

- **Demo no ar** em [betobelch.github.io/devflow-dashboard](https://betobelch.github.io/devflow-dashboard/). O endereço dava erro 404 porque a página ficava em `public/`; agora a raiz redireciona para o app.
- **Sem erros no console:** dashboard, projetos, tarefas, configurações, login e cadastro foram conferidos no navegador. Havia erros de JavaScript nas páginas de projetos, tarefas e configurações (o script do dashboard procurava elementos que só existem nele); foram corrigidos.
- **Seis telas navegáveis** com CRUD de projetos e tarefas, Kanban e filtros, sem servidor nem banco de dados.

## Como rodar

Não precisa instalar nada para ver a interface: abra `public/login.html` no navegador ou sirva a pasta.

```bash
npx serve public
# ou: python3 -m http.server 3000 --directory public
```

Entre com qualquer e-mail e senha. Para começar do zero, limpe o `localStorage` do site no navegador.

A base Next.js (`app/`, `components/ui/`) usa `pnpm install` e `pnpm dev`, mas ainda não tem páginas próprias: a
interface completa está em `public/`.

## Próximos passos

- Migrar as telas de `public/` para páginas do Next.js usando os componentes shadcn/ui já instalados.
- Autenticação real e banco de dados (ex.: Auth.js + PostgreSQL), no lugar do login simulado e do `localStorage`.
- Busca global, cálculo automático do progresso pelos status das tarefas e PWA.

## Estrutura

```
index.html            redireciona para public/ (GitHub Pages)
public/
  login.html, register.html     login e cadastro (simulados)
  index.html, dashboard.js      dashboard
  projects.html, projects.js    projetos
  tasks.html, tasks.js          tarefas (lista e Kanban)
  settings.html, settings.js    configurações
  script.js, auth.js            estado, navegação e autenticação simulada
  styles.css                    tema escuro
app/, components/ui/  base Next.js + shadcn/ui para a próxima versão
docs/                 capturas de tela e notas de desenvolvimento (historico/)
```

## Licença

[MIT](LICENSE).

---

<div align="center">

Feito por **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

</div>
