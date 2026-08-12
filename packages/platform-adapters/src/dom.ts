export function firstText(root: ParentNode, selectors: readonly string[]): string | undefined {
  for (const selector of selectors) {
    const value = root.querySelector(selector)?.textContent?.trim()
    if (value) return value
  }
  return undefined
}

export function firstAttribute(
  root: ParentNode,
  selectors: readonly string[],
  attribute: string,
): string | undefined {
  for (const selector of selectors) {
    const value = root.querySelector(selector)?.getAttribute(attribute)?.trim()
    if (value) return value
  }
  return undefined
}

export function findValueNearLabel(
  document: Document,
  labels: readonly string[],
): string | undefined {
  const normalizedLabels = labels.map((label) => label.toLocaleLowerCase())
  const candidates = document.querySelectorAll('main [data-testid], main dt, main p, main span, main h2, main h3')
  for (const candidate of candidates) {
    const text = candidate.textContent?.trim().toLocaleLowerCase()
    if (!text || !normalizedLabels.some((label) => text === label || text.startsWith(`${label} `))) continue
    const parent = candidate.parentElement
    if (!parent) continue
    const values = [...parent.querySelectorAll('dd, strong, [data-value], span, p')]
      .map((element) => element.textContent?.trim())
      .filter((value): value is string => Boolean(value && value !== candidate.textContent?.trim()))
    const numeric = values.find((value) => /\d/.test(value))
    if (numeric) return numeric
  }
  return undefined
}

export function matchingRows(document: Document, selectors: readonly string[]): Element[] {
  for (const selector of selectors) {
    const rows = [...document.querySelectorAll(selector)]
    if (rows.length > 0) return rows
  }
  return []
}

export function trackIdFromHref(href?: string): string | undefined {
  if (!href) return undefined
  const match = href.match(/\/(?:track|song|video)\/([^/?#]+)/)
  return match?.[1]
}
