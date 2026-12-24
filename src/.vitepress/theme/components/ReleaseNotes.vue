<script setup lang="ts">
// 正式版更新记录，用于更新日志页。用法：<ReleaseNotes />，按页面语言显示。
import { computed } from 'vue'
import { useData } from 'vitepress'
import { data, type Data } from '../releases.data'

const { lang } = useData()
const releases = computed(() => data[lang.value as keyof Data] ?? data['zh-CN'])
</script>

<template>
  <template v-for="r in releases" :key="r.tag">
    <h3 :id="r.tag" tabindex="-1">
      <a :href="r.url" target="_blank" rel="noreferrer">{{ r.tag }}</a> · {{ r.date }}
      <a class="header-anchor" :href="`#${r.tag}`" :aria-label="`Permalink to ${r.tag}`">&ZeroWidthSpace;</a>
    </h3>
    <div v-html="r.html" />
  </template>
</template>
