# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

## New frontend features (added)

All features are frontend-only and persist in `localStorage` — no backend needed.

| Feature | Where |
|---|---|
| Toast notifications | global (`context/ToastContext.jsx`) |
| Back-to-top button | all pages (`components/BackToTop.jsx`) |
| Newsletter signup | footer (`components/NewsletterForm.jsx`) |
| Coupon codes (`WELCOME10`, `STYLE20`, `FLAT150`, `FREESHIP`) | Checkout (`utils/coupons.js`) |
| Ratings & reviews (write, sort, helpful vote, delete) | Product page |
| Size guide (inches / cm) | Product page |
| Delivery date & COD checker by PIN code | Product page |
| Share product link | Product page |
| Recently viewed products | Product page |
| Order tracking timeline, cancel order, order again, search & filter | My Orders |
| Edit profile, change password with strength meter, account stats | Account Details |
| FAQ accordion | Help Center (`/help`) |

Coupon summary: discount and coupon code are saved on each order and shown on the confirmation page.
Order tracking is a browser-side simulation (one stage per minute) for demo purposes.
