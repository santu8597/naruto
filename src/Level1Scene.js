import { BaseLevelScene } from './BaseLevelScene.js'
import { KakashiPlayer } from './KakashiPlayer.js'
import { SasukePlayer } from './SasukePlayer.js'
import { NarutoPlayer } from './NarutoPlayer.js'
import { SoundNinja } from './SoundNinja.js'

export class Level1Scene extends BaseLevelScene {
  constructor() {
    super({
      key: "Level1Scene",
    })
  }

  // 资源已在 Preloader 中加载，无需重复加载

  create() {
    try {
      console.log('Level1Scene create started')
      
      // 设置初始化标志
      this.isInitialized = false
      
      // 创建基础游戏元素
      this.createBaseElementsAsync().then(() => {
        // 播放背景音乐
        this.backgroundMusic = this.sound.add("ninja_adventure_theme", {
          volume: 0.6,
          loop: true
        })
        this.backgroundMusic.play()
        
        // 标记场景已完全初始化
        this.isInitialized = true
        
        console.log('Level1Scene create completed')
      }).catch(error => {
        console.error('Error in Level1Scene create:', error)
        // 即使出错也要标记为初始化，避免卡住
        this.isInitialized = true
      })
    } catch (error) {
      console.error('Synchronous error in Level1Scene create:', error)
      this.isInitialized = true
    }
  }

  // 异步创建基础元素的包装方法
  async createBaseElementsAsync() {
    await this.createBaseElements()
  }

  update() {
    // 只有当场景完全初始化后才执行update
    if (!this.isInitialized) {
      return
    }
    
    // 调用基础update方法
    this.baseUpdate()
  }

  // 子类重写方法：设置地图尺寸
  setupMapSize() {
    this.mapWidth = 30 * 64  // 30瓦片 x 64像素
    this.mapHeight = 20 * 64 // 20瓦片 x 64像素
  }

  // 创建玩家
  async createPlayer() {
    // 玩家出生在左侧平台上 (x: 3瓦片, y: 17瓦片)
    const playerX = 3 * 64
    const playerY = 17 * 64
    
    // 根据选择的角色创建玩家
    const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
    this.player = await this.createPlayerByType(selectedCharacter, playerX, playerY)
    
    console.log('Player created:', this.player)
  }

  // 创建敌人
  createEnemies() {
    // 在中央低平台上创建一个音忍者 (x: 15瓦片, y: 18瓦片)
    const enemy1 = new SoundNinja(this, 15 * 64, 18 * 64)
    this.enemies.add(enemy1)
    
    // 在右侧高平台上创建一个音忍者 (x: 25瓦片, y: 15瓦片)
    const enemy2 = new SoundNinja(this, 25 * 64, 15 * 64)
    this.enemies.add(enemy2)
    
    // 在中央悬浮平台上创建一个音忍者 (x: 15瓦片, y: 14瓦片)
    const enemy3 = new SoundNinja(this, 15 * 64, 14 * 64)
    this.enemies.add(enemy3)
  }

  // 创建背景
  createBackground() {
    // 使用火影村背景
    let backgroundKey = "konoha_village_background"
    
    // 如果指定的背景不存在，回退到默认森林背景
    if (!this.textures.exists(backgroundKey)) {
      console.warn(`Background ${backgroundKey} not found, using default forest_background`)
      backgroundKey = "forest_background"
    }
    
    // 计算背景缩放 - 让背景高度等于地图高度
    const bgImage = this.add.image(0, 0, backgroundKey).setOrigin(0, 0)
    const bgScale = this.mapHeight / bgImage.height
    bgImage.setScale(bgScale)

    // 如果背景宽度小于地图宽度，需要拼接
    const scaledBgWidth = bgImage.width * bgScale
    const numRepeats = Math.ceil(this.mapWidth / scaledBgWidth)
    
    // 创建多个背景实例进行拼接
    for (let i = 0; i < numRepeats; i++) {
      const bg = this.add.image(i * scaledBgWidth, 0, backgroundKey)
        .setOrigin(0, 0)
        .setScale(bgScale)
        .setScrollFactor(0.2) // 设置视差滚动
    }
  }

  // 创建地图
  createTileMap() {
    // 创建瓦片地图
    this.map = this.make.tilemap({ key: "level1_map" })
    
    // 添加瓦片集
    this.forestGroundTileset = this.map.addTilesetImage("forest_ground", "forest_ground")
    
    // 创建地面层
    this.groundLayer = this.map.createLayer("ground", this.forestGroundTileset, 0, 0)
    
    // 设置碰撞 - 排除空白瓦片
    this.groundLayer.setCollisionByExclusion([-1])
  }

  // 创建装饰元素
  createDecorations() {
    // 在不同位置添加装饰元素
    
    // 左侧平台上的装饰
    const tree1 = this.add.image(2 * 64, 17 * 64, "trees_variant_1")
    tree1.setOrigin(0.5, 1)
    tree1.setScale(0.6) // 统一缩放比例
    this.decorations.add(tree1)
    
    const bush1 = this.add.image(6 * 64, 17.5 * 64, "bushes_variant_1")
    bush1.setOrigin(0.5, 1)
    bush1.setScale(0.4) // 统一缩放比例
    this.decorations.add(bush1)
    
    // 中央区域的装饰
    const tree2 = this.add.image(11 * 64, 18.8 * 64, "trees_variant_2")
    tree2.setOrigin(0.5, 1)
    tree2.setScale(0.6) // 统一缩放比例
    this.decorations.add(tree2)
    
    const rock1 = this.add.image(19 * 64, 19.2 * 64, "rocks_variant_1")
    rock1.setOrigin(0.5, 1)
    rock1.setScale(0.5) // 统一缩放比例
    this.decorations.add(rock1)
    
    // 右侧平台上的装饰
    const tree3 = this.add.image(23 * 64, 15.5 * 64, "trees_variant_3")
    tree3.setOrigin(0.5, 1)
    tree3.setScale(0.6) // 统一缩放比例
    this.decorations.add(tree3)
    
    const woodenPost = this.add.image(27 * 64, 15.5 * 64, "wooden_post_variant_1")
    woodenPost.setOrigin(0.5, 1)
    woodenPost.setScale(0.3) // 统一缩放比例
    this.decorations.add(woodenPost)
    
    // 悬浮平台上的装饰
    const grass1 = this.add.image(10 * 64, 12.8 * 64, "grass_variant_1")
    grass1.setOrigin(0.5, 1)
    grass1.setScale(0.3) // 统一缩放比例
    this.decorations.add(grass1)
    
    const bush2 = this.add.image(16 * 64, 14.8 * 64, "bushes_variant_2")
    bush2.setOrigin(0.5, 1)
    bush2.setScale(0.4) // 统一缩放比例
    this.decorations.add(bush2)
  }
}