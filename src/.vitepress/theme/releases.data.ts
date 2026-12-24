// 更新日志页顶部的正式版记录，构建时读取 public/releases.json（由 Sync release notes 自动同步）。
import { readFileSync } from 'node:fs'
import { createMarkdownRenderer, defineLoader } from 'vitepress'
import { toHant } from '../../../scripts/i18n-hant.mjs'

export interface Release { tag: string; url: string; date: string; html: string }
type Lang = 'zh-CN' | 'zh-TW' | 'en-US' | 'ja-JP'
export type Data = Record<Lang, Release[]>
declare const data: Data
export { data }

// 正文只有中文；小标题与来源名称是固定的几个词，按页面语言显示。
const LABELS: Record<'en-US' | 'ja-JP', [string, string][]> = {
  'en-US': [['兼容性变化', 'Compatibility changes'], ['新增功能', 'New features'], ['问题修复', 'Bug fixes'],
    ['性能优化', 'Performance'], ['其他改进', 'Other improvements'], ['主程序', 'Core']],
  'ja-JP': [['兼容性变化', '互換性の変更'], ['新增功能', '新機能'], ['问题修复', '不具合の修正'],
    ['性能优化', 'パフォーマンス'], ['其他改进', 'その他の改善'], ['主程序', '本体']]
}

function localize(body: string, lang: Lang) {
  if (lang === 'zh-CN') return body
  if (lang === 'zh-TW') return toHant(body)
  for (const [from, to] of LABELS[lang]) {
    body = body.split(`#### ${from}\n`).join(`#### ${to}\n`).split(`[${from} · `).join(`[${to} · `)
  }
  return body
}

export default defineLoader({
  watch: ['../../public/releases.json'],
  async load([file]): Promise<Data> {
    const { releases } = JSON.parse(readFileSync(file, 'utf8'))
    const md = await createMarkdownRenderer('src')
    const build = (lang: Lang) => releases.map((r: any) => {
      const body = String(r.body || '').replace(/\r/g, '')
        .replace(/^相较于 .*本次包含以下改动。\n+/, '')
        .replace(/</g, '&lt;').replace(/\{/g, '&#123;')   // 正文按纯 Markdown 显示，不解析 HTML 与属性
        .replace(/^#+ /gm, '#### ')
      // 标题锚点在各版本之间会重复，只保留版本号的锚点。
      const html = md.render(localize(body + '\n', lang), {})
        .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/g, (_, inner) => `<h4>${inner.replace(/ ?<a class="header-anchor"[\s\S]*?<\/a>/g, '')}</h4>`)
      const date = new Date(Date.parse(r.published_at) + 8 * 3600e3).toISOString().slice(0, 10)   // 北京时间
      return { tag: r.tag_name, url: r.html_url, date, html }
    })
    return { 'zh-CN': build('zh-CN'), 'zh-TW': build('zh-TW'), 'en-US': build('en-US'), 'ja-JP': build('ja-JP') }
  }
})
