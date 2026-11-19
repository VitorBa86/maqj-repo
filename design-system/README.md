# MaqJá · Design System 1.0

Fonte da verdade visual do MaqJá: **mobile-first** (390 × 844) com adaptação completa para **desktop** (1280 / 1440).

| Onde | O quê |
|---|---|
| `design-system/src.html` | Documentação editável (16 seções: fundamentos, componentes, telas) |
| `design-system/build.py` | Gera a versão autossuficiente (logo, ícones e fotos embutidos) |
| `public/design-system/index.html` | Documentação gerada — abra em **http://localhost:5173/design-system/** com `npm run dev` |
| `src/styles/tokens.css` | Tokens no `@theme` do Tailwind v4 + aliases `--ds-*` |
| `src/styles/tokens.ts` | Os mesmos tokens para TypeScript (Leaflet, estilos inline) |
| `public/brand/` | Logotipo oficial: `logo.svg`, `logo-white.svg`, `logo-mark.svg`, `logo-mark-white.svg` |
| Figma **MAQJÁ** | Página *Design System* (documentação), página *Componentes* (Button, Chip, Badge, Input), variáveis *Primitivos / Semânticos / Layout (Mobile·Desktop)*, 26 estilos de texto, 7 de sombra |

Para regerar a documentação depois de editar `src.html`:

```bash
python3 design-system/build.py
```

## Fundamentos em 30 segundos

- **Cores:** Verde Agrícola `#2E7D32` = ação · Laranja Colheita `#FB8C00` = preço e disponibilidade · Verde Broto `#93BE37` = marca · neutros terrosos (`n-*`).
- **Tipografia:** Manrope (títulos e preços) + Inter (interface).
- **Espaço:** grid de 4 pt · margem 16 (mobile) / 32 (desktop).
- **Raios:** badge 6 · input 12 · tile 14 · card 18 · sheet 24 · botões e chips em pílula.
- **Alturas:** botão 52 / input 52 no mobile → botão 44 / input 48 no desktop (via `--ds-button-h` e `--ds-control-h`).

## Como usar no código

As escalas antigas do Tailwind foram **remapeadas** para o DS, então o código existente já herda as cores:

| Classe existente | Agora aponta para |
|---|---|
| `brand-*` | `green-*` (Verde Agrícola) |
| `accent-*`, `amber-*` | `orange-*` (Laranja Colheita) |
| `slate-*`, `gray-*` | `n-*` (neutros terrosos) |
| `emerald-*` | `green-*` (sucesso) |

Em código novo, prefira os nomes do DS: `bg-green-500`, `text-n-600`, `bg-orange-50 text-orange-700`, `rounded-2xl` (card), `shadow-[var(--shadow-ds-2)]`.

### Classes de componente (`src/index.css`)

| Classe | Uso |
|---|---|
| `btn btn-primary` | Uma ação principal por tela (“Reservar”) |
| `btn btn-secondary` | Contorno verde — ação alternativa (“Ver detalhes”, “Pegar agora”) |
| `btn btn-soft` / `btn-ghost` / `btn-accent` / `btn-danger` / `btn-neutral` | Apoio, link, promo, destrutiva, toolbar |
| `btn-lg` / `btn-sm` | 52 px (rodapé mobile) / 36 px (dentro de cards) |
| `chip` + `chip-active` | Filtros e categorias |
| `badge` + `badge-avail` · `badge-brand` · `badge-success` · `badge-neutral` · `badge-info` · `badge-danger` | Status informativo |
| `input`, `label` | Campos (use `aria-invalid` para o estado de erro) |
| `card`, `sheet`, `glass` | Superfícies |
| `price`, `price-lg` | Valores em laranja (sempre ≥ 18 px bold) |
| `fab` | Botão central de QR Code da bottom nav |

### Acessibilidade

- Laranja-500 sobre branco tem contraste 2,4:1 → **só para preço grande**. Texto pequeno em laranja usa `text-orange-700` (4,6:1).
- Alvos de toque ≥ 44 px; status sempre com ícone + texto; foco visível com anel verde de 3 px (`--ds-focus-ring`).
