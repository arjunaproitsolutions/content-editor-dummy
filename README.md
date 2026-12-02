# content-editor-dummy

A fake client site (React 18 + react-i18next, Vite) for testing the Content Editor end to end
before it touches a real project.

```bash
npm install
npm run dev          # normal site, like production
npm run dev:editor   # with the editor widget + i18n key markers (needs the editor server on localhost:3000)
npm run build
```

Test cases built in:

| Case | Where |
|---|---|
| Same text under two keys ("About us": menu + heading) | `nav.about`, `about.title` |
| Sentence with a bold word (`<Trans>`) | `home.sourdough` |
| Text filled in by code | `home.greeting` (`{{name}}`) |
| Two languages | `src/locales/en`, `src/locales/fr` |
| Hard-coded text, same sentence on two pages | "Call us today for custom cakes." in `Home.jsx` and `About.jsx` |
| Hard-coded text in a shared component | "Open Monday to Saturday" in `Footer.jsx` |

`main` is production; the Content Editor commits only to `content-edits` and opens a PR.
