# accart

<div align="center">

![accart Hero](src/assets/hero.png)

*A modern, full-stack e-commerce experience built with React — where browsing feels effortless and checkout feels instant.*

</div>

---

## The Story

**accart** began as a simple question: *what would a shopping experience feel like if it respected the user's time?*

Most e-commerce sites drown you in loaders, redirect chains, and clunky state management. accart takes a different path — built on React 19 with Vite, it uses hash-based routing to keep the entire shopping journey on a single page. No full reloads. No lost scroll position. No "wait, where was I?"

The cart persists in localStorage. The search filters instantly. The promo carousel swipes on touch. Categories, featured deals, best sellers, and budget picks all live on one seamless home page. Click a product and you're there — same session, same cart, same flow.

---

## What Makes It Different

| Detail | Why It Matters |
|--------|----------------|
| **Zero-navigation routing** | Hash-based routes mean instant page transitions — the home page stays mounted, hidden but alive |
| **Smart cart persistence** | localStorage sync means closing the tab doesn't empty your cart |
| **Real-time search** | Type to filter, hit Enter to commit, clear to reset — no debounce lag |
| **Category-aware recommendations** | "You May Also Like" pulls from the same category automatically |
| **Stock-aware adding** | Can't add more than exists — toast tells you exactly what fit |
| **Receipt snapshots** | Orders capture prices at purchase time — your confirmation never drifts |

---

## The Product Universe

20 curated products across **5 categories**, each with real imagery, ratings, discounts, and stock levels:

<div align="center">

| Electronics | Fashion | Accessories | Home & Living | Beauty & Personal Care |
|:-----------:|:-------:|:-----------:|:-------------:|:----------------------:|
| 🎧 Headphones | 👟 Sneakers | 👛 Wallet | 🏺 Vase | 🌸 Perfume |
| ⌚ Smartwatch | 🧥 Denim Jacket | 🕶️ Sunglasses | 💡 Table Lamp | 💄 Lipstick |
| 🔊 Bluetooth Speaker | 🧥 Hoodie | ⌚ Leather Watch | 🕯️ Candle Set | 🛁 Spa Set |
| ⌨️ Mechanical Keyboard | 🥾 Leather Boots | 🎒 Leather Backpack | ☕ Mug Set | 🧴 Moisturizer |

</div>

Every product carries: **price, discount %, rating, stock count, category, description, and a high-res Unsplash image.**

---

## The Journey

```
┌─────────────┐     ┌──────────────┐     ┌────────────┐     ┌──────────────────┐
│   HOME      │────▶│   PRODUCT    │────▶│    CART    │────▶│    CHECKOUT      │
│  (discover) │     │  (decide)    │     │  (review)  │     │  (commit)        │
└─────────────┘     └──────────────┘     └────────────┘     └────────┬─────────┘
                                                                       │
                                                                  ┌────▼────────┐
                                                                  │  CONFIRMATION  │
                                                                  │  (celebrate)   │
                                                                  └──────────────┘
```

**Home** → Promo carousel, category cards, searchable catalog, promotions strip, three curated sections (Featured, Best Sellers, Budget Picks)

**Product** → Full details, quantity selector with stock awareness, add-to-cart toast, related products carousel

**Cart** → Line items with inline quantity controls, subtotal, clear cart, continue shopping

**Checkout** → Validated form (name, email, phone, address), order summary, place order

**Confirmation** → Order number, timestamp, customer info, itemized receipt, total — snapshot frozen in time

---

## Tech Stack

<div align="center">

| Layer | Choice |
|-------|--------|
| **Framework** | React 19 (with React Compiler) |
| **Build** | Vite 6 |
| **Styling** | Custom CSS (no framework) — variables, utilities, component-scoped |
| **Routing** | Hash-based, single-page, no router library |
| **State** | React hooks + custom `useCart` (localStorage sync) |
| **Data** | Static JSON (20 products) |
| **Images** | Unsplash CDN |
| **Linting** | ESLint 9 (flat config) |

</div>

---

## Design Philosophy

> **No UI libraries. No component kits. No shortcuts.**

Every component is hand-written. The CSS uses a custom design system — semantic color tokens, spacing scale, fluid typography, dark-mode ready variables. Buttons, cards, forms, toasts, carousels — all built from scratch to match a single visual language.

The result feels *intentional*. Not "default React app." Not "Bootstrap with extra steps." Just... accart.

---

## Screenshots

<div align="center">

| Home — Discovery | Product — Decision |
|:----------------:|:------------------:|
| ![Home](src/assets/hero.png) | ![Product](src/assets/hero.png) |

| Cart — Review | Confirmation — Celebrate |
|:-------------:|:------------------------:|
| ![Cart](src/assets/hero.png) | ![Confirmation](src/assets/hero.png) |

</div>

---

## The Name

**accart** = *a cart* — spoken fast. One syllable. Lowercase. The kind of name you type without thinking.

---

## Built For

- Learning modern React patterns (hooks, refs, context-free state, compiler-ready code)
- Demonstrating a complete e-commerce flow without a backend
- Showing what's possible with zero dependencies beyond React + Vite
- A portfolio piece that *works* — not just looks good in screenshots

---

<div align="center">

**Explore the code. Run it. Break it. Make it yours.**

`npm install && npm run dev`

</div>