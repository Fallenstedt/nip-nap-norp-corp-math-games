<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Emoji: objects only

Every emoji in the app (UI text, game icons, level badges, confetti, celebration presets) must be an **object**, such as 🎉 🎊 🎈 🏆 ⭐ 🌟 🌈 🧮 🚲 🚗 🚀.

- **Never** use faces or smileys (😀 🥳 🤩), people or body parts, including hands (👍 👏 🙌), or animals and creatures (🐸 🦊 🐣 🦄).
- This covers emoji in code, config, `src/lib/celebrate.ts` defaults, and examples in docs.
- Some object emoji are drawn with an animal or face on some platforms (for example 🪙 shows an eagle on Apple devices). Avoid those as well.
- When unsure whether an emoji counts, pick a different object.
