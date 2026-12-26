import { type GrullyI18nPlugin, type GrullyI18nVars } from '@grully/i18n'
import nunjucks, { type ConfigureOptions, type Environment, type Extension } from 'nunjucks'
import path from 'node:path'

export type GrullyI18nNunjucksOptions = ConfigureOptions & {
    filters?: Record<string, (...args: any[]) => any>
    globals?: GrullyI18nVars
    extensions?: Record<string, Extension>
}

export type GrullyI18nNunjucksPlugin = GrullyI18nPlugin & {
    env: Environment
    options: GrullyI18nNunjucksOptions
}

const toTemplatePath = (filePath: string, rootFolder: string) => {
    const relativePath = path.relative(
        path.resolve(rootFolder),
        path.resolve(filePath)
    )

    return relativePath.split(path.sep).join('/')
}

/**
 * Creates a Grully i18n plugin that uses Nunjucks templates for translation files
 */
const i18nNjk = (options: GrullyI18nNunjucksOptions = {}): GrullyI18nNunjucksPlugin => {
    const createEnv = (rootFolder: string, needCache: boolean) => {
        const {
            filters = {},
            globals = {},
            extensions = {},
            ...configureOptions
        } = options

        const env = nunjucks.configure(
            path.resolve(rootFolder),
            {
                noCache: !needCache,
                ...configureOptions
            }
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
        env: new nunjucks.Environment(),
        options,
        extension: 'njk',
        init(initOptions) {
            const {
                rootFolder,
                needCache
            } = initOptions

            plugin.env = createEnv(rootFolder, needCache)
        },
        render(options) {
            const {
                vars = {},
                path: filePath,
                rootFolder
            } = options

            const templatePath = toTemplatePath(filePath, rootFolder)

            return plugin.env.render(
                templatePath,
                vars
            )
        },
        compile(options) {
            const {
                path: filePath,
                rootFolder
            } = options

            const templatePath = toTemplatePath(filePath, rootFolder)
            const template = plugin.env.getTemplate(templatePath)

            return vars => template.render(vars ?? {})
        },
    }

    return plugin
}

export default i18nNjk
