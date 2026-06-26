import { watchEffect, toValue, type MaybeRefOrGetter } from 'vue'

interface SeoOptions {
  title?: MaybeRefOrGetter<string | undefined>
  description?: MaybeRefOrGetter<string | undefined>
  image?: MaybeRefOrGetter<string | undefined>
}

const appName = (import.meta.env.VITE_APP_NAME as string) ?? 'Cabin'

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name'): void {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/**
 * Applies route-based SEO metadata. On the client it patches document head;
 * during SSR the same data would be serialized into the template.
 */
export function useSeo(options: SeoOptions): void {
  watchEffect(() => {
    const rawTitle = toValue(options.title)
    const description = toValue(options.description)
    const image = toValue(options.image)

    const title = rawTitle ? `${rawTitle} · ${appName}` : appName
    if (typeof document !== 'undefined') {
      document.title = title
    }
    if (description) {
      setMeta('description', description)
      setMeta('og:description', description, 'property')
    }
    setMeta('og:title', title, 'property')
    setMeta('og:type', 'website', 'property')
    if (image) {
      setMeta('og:image', image, 'property')
    }
  })
}
