<template>
  <div class="ipod-portfolio">
    <div v-if="!selected" class="list-view">
      <div class="mode-tabs">
        <div
          v-for="tab in tabs"
          :key="tab.key"
          class="mode-tab"
          :class="{ active: mode === tab.key }"
          @click="mode = tab.key; highlightIndex = 0"
        >
          {{ tab.label }}
          <span class="tab-count">{{ tab.count }}</span>
        </div>
      </div>
      <div class="list-body">
        <div
          v-for="(item, i) in currentList"
          :key="item.name"
          class="list-item"
          :class="{ highlight: highlightIndex === i }"
          @click="highlightIndex = i; selectProject(item)"
        >
          <span class="item-icon">{{ item.icon }}</span>
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-meta">{{ item.meta }}</div>
          </div>
          <span class="item-arrow">›</span>
        </div>
      </div>
    </div>

    <div v-else class="detail-view">
      <div class="detail-header" @click="selected = null">
        <span class="back">‹</span>
        <span>返回</span>
        <span class="detail-title">{{ selected.name }}</span>
      </div>
      <div class="detail-body">
        <div v-if="selected.image" class="detail-media">
          <div v-if="!detailLoaded" class="detail-loading">加载中…</div>
          <img
            :key="selected.image"
            :src="selected.image"
            :alt="selected.name"
            class="detail-img"
            :class="{ loaded: detailLoaded }"
            decoding="async"
            @load="detailLoaded = true"
            @error="detailLoaded = true"
          />
        </div>
        <div v-else class="detail-placeholder">
          <span class="ph-icon">{{ selected.icon }}</span>
          <span class="ph-text">企业内部系统，涉及公司数据，暂不展示截图</span>
        </div>
        <div class="detail-info">
          <div class="detail-name">{{ selected.name }}</div>
          <div class="detail-meta">{{ selected.meta }} · {{ selected.role }}</div>
          <div class="detail-tags">
            <span v-for="tag in selected.tags" :key="tag">{{ tag }}</span>
          </div>
          <div class="detail-desc">{{ selected.description }}</div>
          <div class="detail-tech"><strong>技术栈：</strong>{{ selected.tech }}</div>
          <a v-if="selected.github" :href="selected.github" target="_blank" class="github-btn">🐙 查看 GitHub</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, watch } from 'vue'
import { selfProjects, enterpriseProjects } from '../../data/projects'

const mode = ref('self')
const selected = ref(null)
const highlightIndex = ref(0)
const detailLoaded = ref(false)

const wheelAction = inject('wheelAction')

watch(wheelAction, (action) => {
  if (!action) return
  if (action.type === 'prev') {
    if (selected.value) {
      selected.value = null
    } else if (highlightIndex.value > 0) {
      highlightIndex.value--
    }
  } else if (action.type === 'next') {
    if (!selected.value && highlightIndex.value < currentList.value.length - 1) {
      highlightIndex.value++
    }
  } else if (action.type === 'select') {
    if (!selected.value) {
      selectProject(currentList.value[highlightIndex.value])
    }
  } else if (action.type === 'scroll') {
    if (selected.value) {
      const el = document.querySelector('.view-content')
      if (el) el.scrollTop += action.amount
    } else {
      if (action.amount < 0 && highlightIndex.value > 0) {
        highlightIndex.value--
      } else if (action.amount > 0 && highlightIndex.value < currentList.value.length - 1) {
        highlightIndex.value++
      }
    }
  }
})

const projectMap = { self: selfProjects, enterprise: enterpriseProjects }

const tabs = [
  { key: 'self', label: '✍️ 自研', count: selfProjects.length },
  { key: 'enterprise', label: '🏭 企业', count: enterpriseProjects.length },
]

const currentList = computed(() => projectMap[mode.value])

function selectProject(item) {
  selected.value = item
  detailLoaded.value = false
  prefetchNext(item)
}

function prefetchNext(item) {
  const list = currentList.value
  const idx = list.findIndex((p) => p.name === item.name)
  const next = list[idx + 1]
  if (!next || !next.image) return
  const run = () => {
    const img = new Image()
    img.decoding = 'async'
    img.src = next.image
  }
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(run, { timeout: 1200 })
  } else {
    setTimeout(run, 250)
  }
}
</script>

<style scoped>
.ipod-portfolio { height: 100%; display: flex; flex-direction: column; }

.mode-tabs {
  display: flex; background: #c8c8c0; border-bottom: 1px solid #aaa; flex-shrink: 0;
  padding: 5px 4px 0; gap: 3px;
}
.mode-tab {
  flex: 1; text-align: center; padding: 4px 0 3px; font-size: 9px; cursor: pointer; color: #555;
  font-family: var(--font-pixel);
  border: 1px solid #8a8678; border-bottom: none; border-radius: 4px 4px 0 0;
  background: linear-gradient(to bottom, #f5f4ec, #d9d6c6);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.9);
  user-select: none;
  transition: all 0.15s;
}
.mode-tab:hover {
  color: #2455a8;
  background: linear-gradient(to bottom, #fffef8, #e8e6d8);
}
.mode-tab.active {
  background: linear-gradient(to bottom, #4a7abf, #3a6aad); color: white; font-weight: bold;
  text-shadow: 1px 1px 0 rgba(0,0,0,0.35);
  border-color: #3a6aad;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.35);
  position: relative; top: 1px;
}
.tab-count {
  display: inline-block; min-width: 14px; margin-left: 3px; padding: 0 3px;
  font-size: 8px; line-height: 12px; text-align: center; border-radius: 6px;
  background: rgba(0,0,0,0.12); color: inherit;
}
.mode-tab.active .tab-count { background: rgba(255,255,255,0.28); }

.list-view { display: flex; flex-direction: column; }
.list-body { background: linear-gradient(to bottom, #e8e8f0, #d8d8e0); }

.list-item {
  display: flex; align-items: center; padding: 7px 10px;
  border-bottom: 1px solid #c8c8c8; cursor: pointer; gap: 8px;
}
.list-item:active { background: linear-gradient(to bottom, #4a7abf, #3a6aad); color: white; }
.list-item.highlight { background: linear-gradient(to bottom, #4a7abf, #3a6aad); color: white; }
.item-icon { font-size: 14px; }
.item-info { flex: 1; min-width: 0; }
.item-name { font-size: 11px; font-weight: bold; font-family: var(--font-pixel); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.item-meta { font-size: 8px; opacity: 0.7; margin-top: 1px; }
.item-arrow { font-size: 14px; opacity: 0.5; }

.detail-view { display: flex; flex-direction: column; }
.detail-header {
  display: flex; align-items: center; gap: 4px; padding: 5px 10px;
  background: linear-gradient(to bottom, #4a6fa5, #3a5f95);
  color: white; font-family: var(--font-pixel); font-size: 11px; cursor: pointer; flex-shrink: 0;
}
.back { font-size: 16px; }
.detail-title { margin-left: auto; opacity: 0.8; font-size: 10px; }

.detail-body { background: #fff; }
.detail-media { position: relative; min-height: 100px; background: #f3f3f3; }
.detail-loading {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-size: 9px; color: #999; font-family: var(--font-pixel);
}
.detail-img {
  position: relative; z-index: 1;
  width: 100%; height: auto; display: block; border-bottom: 1px solid #eee;
  opacity: 0; transition: opacity 0.25s ease;
}
.detail-img.loaded { opacity: 1; }
.detail-info { padding: 8px 10px; }
.detail-name { font-size: 13px; font-weight: bold; color: #2455a8; margin-bottom: 2px; font-family: var(--font-pixel); }
.detail-meta { font-size: 9px; color: #888; margin-bottom: 5px; }
.detail-tags { display: flex; gap: 3px; flex-wrap: wrap; margin-bottom: 5px; }
.detail-tags span { background: #2455a8; color: white; font-size: 8px; padding: 1px 5px; border-radius: 2px; }
.detail-desc { font-size: 10px; color: #444; line-height: 1.5; margin-bottom: 5px; font-family: var(--font-body); }
.detail-tech { font-size: 9px; color: #666; line-height: 1.5; margin-bottom: 6px; font-family: var(--font-body); }
.detail-tech strong { color: #333; }
.github-btn {
  display: block; text-align: center; background: #24292e; color: #fff;
  font-size: 9px; padding: 4px 8px; border-radius: 3px; text-decoration: none;
  font-family: var(--font-pixel);
}
.detail-placeholder {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; min-height: 120px; padding: 18px; background: #eee; text-align: center;
}
.detail-placeholder .ph-icon { font-size: 40px; }
.detail-placeholder .ph-text { font-size: 9px; color: #888; line-height: 1.5; font-family: var(--font-body); }
</style>
