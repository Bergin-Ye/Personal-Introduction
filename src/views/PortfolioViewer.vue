<template>
  <div class="portfolio-viewer">
    <div class="menu-bar">
      <span>文件(F)</span>
      <span>查看(V)</span>
      <span>图像(I)</span>
      <span>帮助(H)</span>
    </div>

    <div class="mode-tabs">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="mode-tab"
        :class="{ active: mode === tab.key }"
        @click="switchMode(tab.key)"
      >
        {{ tab.label }}
        <span class="tab-count">{{ tab.count }}</span>
      </div>
    </div>

    <div class="viewer-body">
      <div class="image-area" ref="imageArea">
        <div class="image-wrapper">
          <div v-if="currentProject.image && !imageLoaded" class="img-loading">
            <div class="spinner"></div>
            <span>加载中…</span>
          </div>
          <img
            v-if="currentProject.image"
            :key="currentProject.image"
            :src="currentProject.image"
            :alt="currentProject.name"
            class="project-img"
            :class="{ loaded: imageLoaded }"
            decoding="async"
            fetchpriority="high"
            @load="onImageLoad"
            @error="imageLoaded = true"
          />
          <div v-else class="img-placeholder">
            <div class="ph-icon">{{ currentProject.icon }}</div>
            <div class="ph-text">企业内部系统，涉及公司数据，暂不展示截图</div>
          </div>
        </div>
      </div>

      <div class="info-panel">
        <div class="project-name">{{ currentProject.name }}</div>
        <div class="project-meta">{{ currentProject.meta }}</div>
        <div class="project-tags">
          <span v-for="tag in currentProject.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
        <div class="project-desc">{{ currentProject.description }}</div>
        <div class="project-details">
          <div><strong>角色：</strong>{{ currentProject.role }}</div>
          <div><strong>技术栈：</strong>{{ currentProject.tech }}</div>
        </div>

        <a v-if="currentProject.github" :href="currentProject.github" target="_blank" class="github-link">
          🐙 查看 GitHub 仓库
        </a>

        <div class="nav-buttons">
          <button :disabled="currentIndex === 0" @click="prev">◀ 上一个</button>
          <span>{{ currentIndex + 1 }} / {{ projects.length }}</span>
          <button :disabled="currentIndex >= projects.length - 1" @click="next">下一个 ▶</button>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <span>就绪</span>
      <span>{{ currentProject.name }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { selfProjects, enterpriseProjects } from '../data/projects'

const imageArea = ref(null)
const mode = ref('self')
const currentIndex = ref(0)
const imageLoaded = ref(false)

const projectMap = { self: selfProjects, enterprise: enterpriseProjects }

const tabs = [
  { key: 'self', label: '✍️ 自研项目', count: selfProjects.length },
  { key: 'enterprise', label: '🏭 企业实战', count: enterpriseProjects.length },
]

const projects = computed(() => projectMap[mode.value])
const currentProject = computed(() => projects.value[currentIndex.value])

watch(currentProject, () => {
  imageLoaded.value = false
})

// 当前图片加载完成后再空闲预取下一张，浏览时基本无感等待
function prefetch(src) {
  if (!src) return
  const img = new Image()
  img.decoding = 'async'
  img.src = src
}

function prefetchNext() {
  const next = projects.value[currentIndex.value + 1]
  if (!next || !next.image) return
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => prefetch(next.image), { timeout: 1200 })
  } else {
    setTimeout(() => prefetch(next.image), 250)
  }
}

function onImageLoad() {
  imageLoaded.value = true
  prefetchNext()
}

function scrollToTop() {
  nextTick(() => {
    if (imageArea.value) imageArea.value.scrollTop = 0
  })
}

function switchMode(m) {
  mode.value = m
  currentIndex.value = 0
  scrollToTop()
}

function prev() {
  if (currentIndex.value > 0) {
    currentIndex.value--
    scrollToTop()
  }
}

function next() {
  if (currentIndex.value < projects.value.length - 1) {
    currentIndex.value++
    scrollToTop()
  }
}
</script>

<style scoped>
.portfolio-viewer {
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: var(--font-pixel);
}

.menu-bar {
  background: var(--xp-menu-bg);
  padding: 3px 8px;
  border-bottom: 1px solid var(--xp-border);
  font-size: 11px;
  display: flex;
  gap: 14px;
}

.mode-tabs {
  display: flex;
  background: var(--xp-menu-bg);
  padding: 6px 8px 0;
  gap: 4px;
  border-bottom: 1px solid var(--xp-border);
}

.mode-tab {
  padding: 6px 16px;
  font-size: 11px;
  cursor: pointer;
  border: 1px solid #8a8678;
  border-bottom: none;
  border-radius: 5px 5px 0 0;
  color: #444;
  background: linear-gradient(to bottom, #f5f4ec, #d9d6c6);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  user-select: none;
  transition: all 0.15s;
}

.mode-tab:hover {
  color: var(--xp-link);
  background: linear-gradient(to bottom, #fffef8, #e8e6d8);
  box-shadow: inset 0 1px 0 #fff;
}

.mode-tab.active {
  background: linear-gradient(to bottom, var(--xp-taskbar-start), var(--xp-taskbar-end));
  color: #fff;
  text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.35);
  border-color: #2455a8;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2px 6px rgba(36, 85, 168, 0.35);
  position: relative;
  top: 1px;
}

.tab-count {
  display: inline-block;
  min-width: 16px;
  margin-left: 5px;
  padding: 0 4px;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
  border-radius: 7px;
  background: rgba(0, 0, 0, 0.12);
  color: inherit;
}

.mode-tab.active .tab-count {
  background: rgba(255, 255, 255, 0.28);
}

.viewer-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.image-area {
  flex: 1;
  background: #2a2a3e;
  overflow-y: auto;
  padding: 12px;
}

.image-wrapper {
  position: relative;
  width: 100%;
  min-height: 240px;
  display: flex;
  justify-content: center;
}

.img-loading {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #9fb0cf;
  font-family: var(--font-pixel);
  font-size: 10px;
}

.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.18);
  border-top-color: #6fa0e8;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.project-img {
  max-width: 100%;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.project-img.loaded {
  opacity: 1;
}

.info-panel {
  width: 240px;
  background: var(--xp-menu-bg);
  overflow-y: auto;
  border-left: 1px solid var(--xp-border);
}

.project-name {
  font-size: 14px;
  font-weight: bold;
  color: var(--xp-link);
  padding: 12px 12px 4px;
}

.project-meta {
  font-size: 10px;
  color: #888;
  padding: 0 12px 8px;
  border-bottom: 1px solid #ddd;
}

.project-tags {
  padding: 8px 12px;
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  border-bottom: 1px solid #ddd;
}

.tag {
  background: var(--xp-link);
  color: white;
  padding: 2px 6px;
  font-size: 9px;
  border-radius: 2px;
}

.project-desc {
  font-family: var(--font-body);
  font-size: 14px;
  color: #333;
  padding: 12px;
  line-height: 1.5;
  border-bottom: 1px solid #ddd;
}

.project-details {
  font-family: var(--font-body);
  font-size: 13px;
  color: #555;
  padding: 12px;
  line-height: 1.8;
}

.github-link {
  display: block;
  margin: 0 12px 12px;
  padding: 8px 12px;
  background: #24292e;
  color: #fff;
  text-align: center;
  text-decoration: none;
  font-size: 11px;
  font-family: var(--font-pixel);
  border-radius: 4px;
  transition: background 0.2s;
}

.github-link:hover {
  background: #444d56;
}

.nav-buttons {
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #ddd;
  font-size: 10px;
}

.nav-buttons button {
  background: var(--xp-menu-bg);
  border: 1px solid var(--xp-border);
  padding: 3px 10px;
  font-size: 10px;
  font-family: var(--font-pixel);
  cursor: pointer;
  border-radius: 2px;
}

.nav-buttons button:disabled {
  opacity: 0.4;
  cursor: default;
}

.status-bar {
  background: var(--xp-menu-bg);
  border-top: 1px solid var(--xp-border);
  padding: 3px 8px;
  font-size: 10px;
  color: #666;
  display: flex;
  justify-content: space-between;
}
.img-placeholder {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 10px; min-height: 260px; background: #f3f3f3; color: #888; text-align: center; padding: 24px;
}
.img-placeholder .ph-icon { font-size: 56px; }
.img-placeholder .ph-text { font-size: 12px; }
</style>
