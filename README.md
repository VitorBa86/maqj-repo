# MaqJá

Aplicativo de demonstração para aluguel de maquinário agrícola, feito com React, TypeScript e Vite. O fluxo inclui catálogo e mapa, disponibilidade por data, reserva, checkout simulado e uma área do proprietário.

## Rodar localmente

Use Node.js 22.12 ou superior e npm.

```bash
npm ci
npm run dev
```

Abra [MaqJá no localhost](http://localhost:5173/). Entre com a conta de demonstração `admin@gmail.com` / `admin123` ou crie uma conta de teste. As contas e reservas ficam no navegador. O app não precisa de banco de dados e não realiza cobranças.

## Estrutura do repositório

| Pasta | Conteúdo |
| --- | --- |
| `src/` | Páginas, componentes, estado, dados de demonstração e estilos do aplicativo |
| `public/` | Logotipos, imagens de máquinas e a documentação visual em HTML |
| `design-system/` | Fonte, imagens e script que geram a documentação visual |

O `package-lock.json` fixa as versões das dependências. `node_modules/`, `dist/` e configurações locais ficam fora do Git.

## Verificar e compilar

```bash
npm run lint
npm run build
npm run preview
```

O build gera o site estático em `dist/`. O comando `preview` serve esse resultado localmente.

## Design system

Abra a [documentação visual](http://localhost:5173/design-system/) com o servidor local ativo. Os tokens usados no app estão em [`src/styles/`](src/styles/). O [guia do design system](design-system/README.md) descreve os componentes e a regeneração do HTML. A cópia pronta em `public/design-system/index.html` acompanha o repositório para que a documentação funcione sem Python durante o build do aplicativo.
