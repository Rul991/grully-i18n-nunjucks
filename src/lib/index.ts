import { type GrullyI18nPlugin, type GrullyI18nVars } from '@grully/i18n'
import { configure, Environment, type ConfigureOptions, type Extension } from 'nunjucks'

export type GrullyI18nNunjucksOptions = ConfigureOptions & {
    filters?: Record<string, (...args: any[]) => any>
    globals?: GrullyI18nVars
    extensions?: Record<string, Extension>
}

type GrullyI18nNunjucksPlugin = GrullyI18nPlugin & {
    env: Environment
}

/**
 * Creates a Grully i18n plugin that uses Nunjucks templates for translation files
 */
const i18nNjk = (options?: GrullyI18nNunjucksOptions): GrullyI18nPlugin => {
    const createEnv = (rootFolder: string) => {
        const filters = options?.filters ?? {}
        const globals = options?.globals ?? {}
        const extensions = options?.extensions ?? {}

        const env = configure(
            rootFolder,
            options
        )

        for (const key in filters) {
            env.addFilter(key, filters[key]!)
        }

        for (const key in globals) {
            env.addGlobal(key, globals[key]!)
        }

        for (const key in extensions) {
            env.addExtension(key, extensions[key]!)
        }

        return env
    }

    const plugin: GrullyI18nNunjucksPlugin = {
        env: new Environment(),
        extension: 'njk',
        init(options) {
            const {
                rootFolder
            } = options

            plugin.env = createEnv(rootFolder)
        },
        render(options) {
            const {
                vars = {},
                key
            } = options

            const path = `${key}.${plugin.extension}`

            return plugin.env.render(
                path,
                vars
            )
        },
        compile(options) {
            return vars => plugin.render({
                ...options,
                vars
            })
        },
    }

    return plugin
}

export default i18nNjk