import Phaser from 'phaser'
import { setupLoadingProgressUI } from './utils.js'

export class Preloader extends Phaser.Scene {
  constructor() {
    super({
      key: "Preloader",
    })
  }

  preload() {
    // 显示加载进度条
    setupLoadingProgressUI(this)
    
    // 使用 asset-pack.json 加载所有资源
    this.load.pack('assetPack', 'assets/asset-pack.json')
  }

  create() {
    // 资源加载完成后，启动标题场景
    this.scene.start("TitleScreen")
  }
}
