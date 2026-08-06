<template>
  <AppleBoot v-if="booting && isMobile" @complete="booting = false" />
  <BootScreen v-else-if="booting" @complete="booting = false" />
  <IpodMobile v-else-if="isMobile" />
  <Desktop v-else />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useDevice } from './composables/useDevice'
import BootScreen from './components/BootScreen.vue'
import AppleBoot from './components/AppleBoot.vue'
import Desktop from './components/Desktop.vue'
import IpodMobile from './components/IpodMobile.vue'
import { preloadPortfolioImages } from './utils/preloadImages'

const { isMobile } = useDevice()
const booting = ref(true)

onMounted(() => {
  // 开机动画播放期间预加载作品集图片，打开作品集时无需再等待
  preloadPortfolioImages()
})
</script>

<style>
#app {
  width: 100%;
  height: 100%;
}
</style>
