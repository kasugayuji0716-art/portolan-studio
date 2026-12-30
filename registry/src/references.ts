export const sources = [
  [
    'bs-split',
    'Bootstrap',
    'Heroes · Responsive image',
    '.flex-lg-row-reverse',
    'heroes',
    '左右に画像と本文、スマホでは縦に配置',
  ],
  [
    'bs-center',
    'Bootstrap',
    'Heroes · Centered',
    '.bg-dark',
    'heroes',
    '中央に見出し、説明、アクションを集約',
  ],
  [
    'bs-features',
    'Bootstrap',
    'Features · Columns',
    '#featured-3',
    'features',
    '広い画面では3列、狭い画面では1列',
  ],
  [
    'bs-cards',
    'Bootstrap',
    'Features · Custom cards',
    '#custom-cards',
    'features',
    '写真の上にテキストを重ねるカードを反復',
  ],
  [
    'us-process',
    'USWDS',
    'Process list',
    '.usa-process-list',
    'process-list',
    '順序を持つリストに見出しと説明を配置',
  ],
  [
    'uk-facts',
    'GOV.UK',
    'Summary list',
    '.govuk-summary-list',
    'summary-list',
    '見出しと値を1組ずつ行で反復',
  ],
  ['uk-faq', 'GOV.UK', 'Accordion', '.govuk-accordion', 'accordion', '見出しを選ぶとその回答を開閉'],
  ['uk-details', 'GOV.UK', 'Details', '.govuk-details', 'details', '要約から詳細を開く単一の案内'],
  [
    'uk-tabs',
    'GOV.UK',
    'Tabs',
    '.govuk-tabs',
    'tabs',
    '見出しの選択に応じて同じ場所のパネルを切り替える',
  ],
  [
    'bs-compare',
    'Bootstrap',
    'Pricing · Compare plans',
    '.table',
    'pricing',
    '比較軸をそろえて複数のプランを見比べる',
  ],
] as const

export function references() {
  return sources.map(([id, site, name, selector, path, pattern]) => {
    const url =
      site === 'Bootstrap'
        ? 'https://getbootstrap.com/docs/5.3/examples/' + path + '/'
        : site === 'USWDS'
          ? 'https://designsystem.digital.gov/components/' + path + '/'
          : 'https://design-system.service.gov.uk/components/' + path + '/'
    return {
      id,
      site,
      name,
      url,
      selector,
      pattern,
      license: site === 'USWDS' ? 'CC0-1.0' : 'MIT',
      file: site === 'GOV.UK' ? 'gov-' + path + '-source' : path,
      document: site === 'GOV.UK' ? url + 'default/index.html' : url,
    }
  })
}
