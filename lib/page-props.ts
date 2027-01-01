export type SearchParamsInput = Promise<Record<string, string | string[] | undefined> | undefined>

export type RouteParams<T extends Record<string, string>> = Promise<T>
