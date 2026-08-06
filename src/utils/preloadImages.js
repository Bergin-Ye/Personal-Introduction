// 站点进入时预加载作品集图片，避免打开作品集窗口时等待加载
// 分小批、利用浏览器空闲时间加载，避免与首屏渲染抢占带宽
import { allProjectImages } from '../data/projects'

export function preloadPortfolioImages() {
  const urls = [...allProjectImages, '/头像.jpg']
  let i = 0

  const loadChunk = () => {
    for (let n = 0; n < 3 && i < urls.length; n++, i++) {
      const img = new Image()
      img.src = urls[i]
    }
    if (i < urls.length) {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(loadChunk, { timeout: 2000 })
      } else {
        setTimeout(loadChunk, 250)
      }
    }
  }

  loadChunk()
}
