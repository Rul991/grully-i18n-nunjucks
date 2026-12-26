# @grully/i18n-nunjucks

Nunjucks renderer plugin for [@grully/i18n](https://www.npmjs.com/package/@grully/i18n). Write bot translations as `.njk` templates with [Nunjucks](https://mozilla.github.io/nunjucks/) syntax and keep the core plugin's locale selection, caching, fallback, and language switching.

- **`.njk` translation files.** Each language lives in `locales/<lang>/`; nested paths form keys such as `start/start`.
- **Nunjucks template features.** Variables, filters, blocks, includes, macros, conditionals, loops, and template inheritance work in translation files.
- **Custom filters, globals, and extensions.** Register them through `i18nNjk(options)`.
- **Standard Nunjucks options.** `ConfigureOptions` are forwarded to the `Environment`. If `noCache` is not set, it follows `@grully/i18n`'s `needCache` option.
- **Access to the environment.** The returned plugin object exposes `env` and `options`.
- **Preloaded templates in cache mode.** With `needCache: true`, templates are loaded through `env.getTemplate()` at startup. With `needCache: false`, `noCache` defaults to `true`, so file edits are picked up on the next render.

```typescript
// locales/en/start/start.njk: Hello, {{ name }}!
bot.use(i18n({ folder: 'locales', defaultLocale: 'en', plugin: i18nNjk() }))

bot.command('start', async ctx => {
    await ctx.reply(ctx.t('start/start', { name: 'Ann' })) //=> "Hello, Ann!"
})
```

## Contents

- [Getting started](#getting-started)
- [Plugin options](#plugin-options)
- [Related packages](#related-packages)

## Getting started

Install grammY, the core i18n package, and the Nunjucks plugin:

```bash
npm install grammy @grully/i18n @grully/i18n-nunjucks
```

Create a translation file for each language:

`locales/en/start/start.njk`:

```nunjucks
Hello, {{ name }}!
```

`locales/ru/start/start.njk`:

```nunjucks
Привет, {{ name }}!
```

Use the plugin in your bot:

```typescript
import { Api, Bot, session, type Context, type SessionFlavor } from "grammy"
import i18n, {
    type GrullyI18nApiFlavor,
    type GrullyI18nFlavor,
    type GrullyI18nSessionData,
} from "@grully/i18n"
import i18nNjk from "@grully/i18n-nunjucks"

type BotContext = GrullyI18nFlavor<Context & SessionFlavor<GrullyI18nSessionData>>
type BotApi = GrullyI18nApiFlavor<Api>

const bot = new Bot<BotContext, BotApi>(process.env.TOKEN!)

bot.use(session({
    initial: () => ({ languageCode: "en" }),
}))

bot.use(i18n<BotContext>({
    folder: "locales",
    defaultLocale: "en",
    plugin: i18nNjk(),
}))

bot.command("start", async ctx => {
    await ctx.reply(ctx.t("start/start", { name: ctx.from?.first_name }))
})

bot.command("set_lang", async ctx => {
    const lang = ctx.match || "en"
    const applied = ctx.i18n.setLanguage(lang)

    await ctx.reply(applied)
})

bot.start()
```

## Plugin options

`i18nNjk()` accepts Nunjucks [ConfigureOptions](https://mozilla.github.io/nunjucks/api.html#configure) plus three fields for custom helpers:

```typescript
const njkPlugin = i18nNjk({
    // Passed to Nunjucks Environment
    autoescape: false,
    // Custom filters
    filters: {
        uppercase: (value: string) => value.toUpperCase(),
    },
    // Variables available in every template
    globals: {
        botName: "MyBot",
    },
    // Custom Nunjucks extensions
    extensions: {
        MyExtension: new MyExtension(),
    },
})

njkPlugin.env // configured Nunjucks Environment
njkPlugin.options // original plugin options
```

`filters`, `globals`, and `extensions` are registered on the environment and are not passed to `configure()`. The template loader is rooted at the locales folder, and template paths include the language folder (`en/start/start.njk`).

Nunjucks options are forwarded to the environment. Pass `autoescape: false` when templates should return raw HTML instead of escaped values.

## Related packages

- [@grully/i18n](https://www.npmjs.com/package/@grully/i18n): core plugin
- [@grully/i18n-pug](https://www.npmjs.com/package/@grully/i18n-pug): Pug renderer
- [@grully/i18n-rmu](https://www.npmjs.com/package/@grully/i18n-rmu): Rul MarkUp renderer
