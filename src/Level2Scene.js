import { BaseLevelScene } from './BaseLevelScene.js'
import { KakashiPlayer } from './KakashiPlayer.js'
import { SoundNinja } from './SoundNinja.js'

export class Level2Scene extends BaseLevelScene {
  constructor() {
    super({
      key: "Level2Scene",
    })
  }

  // 资源已在 Preloader 中加载，无需重复加载

  create() {
    console.log('Level2Scene create started')
    
    // 设置初始化标志
    this.isInitialized = false
    
    try {
      console.log('Level2Scene: Creating base elements...')
      // 创建基础游戏元素 (异步处理)
      this.createBaseElementsAsync().then(() => {
        console.log('Level2Scene: Base elements created successfully')

        console.log('Level2Scene: Setting up background music...')
        // 播放背景音乐
        this.backgroundMusic = this.sound.add("ninja_adventure_theme", {
          volume: 0.6,
          loop: true
        })
        this.backgroundMusic.play()
        console.log('Level2Scene: Background music started')
        
        // 标记场景已完全初始化
        this.isInitialized = true
        console.log('Level2Scene: Scene fully initialized')
      }).catch(error => {
        console.error('Error creating Level2Scene:', error)
        console.error('Error stack:', error.stack)
        // 即使出错也要标记为初始化，避免卡住
        this.isInitialized = true
        console.log('Level2Scene: Initialization flag set despite error')
      })
    } catch (error) {
      console.error('Synchronous error in Level2Scene create:', error)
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
    this.mapWidth = 35 * 64  // 35瓦片宽
    this.mapHeight = 20 * 64 // 20瓦片高
  }

  // 创建玩家
  async createPlayer() {
    // 玩家出生在左侧平台上 (x: 3瓦片, y: 17瓦片)
    const playerX = 3 * 64
    const playerY = 17 * 64
    
    // 根据选择的角色创建玩家
    const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
    this.player = await this.createPlayerByType(selectedCharacter, playerX, playerY)
  }

  // 创建敌人
  createEnemies() {
    // 在第一个石台上创建一个音忍者 (x: 12瓦片, y: 16瓦片) - 调整到新平台高度
    const enemy1 = new SoundNinja(this, 12 * 64, 16 * 64)
    this.enemies.add(enemy1)
    
    // 在中央高台上创建两个音忍者 (x: 20瓦片, 23瓦片, y: 14瓦片) - 调整到新平台高度
    const enemy2 = new SoundNinja(this, 20 * 64, 14 * 64)
    this.enemies.add(enemy2)
    
    const enemy3 = new SoundNinja(this, 23 * 64, 14 * 64)
    this.enemies.add(enemy3)
    
    // 在第二个石台上创建一个音忍者 (x: 30瓦片, y: 15瓦片) - 调整到新平台高度
    const enemy4 = new SoundNinja(this, 30 * 64, 15 * 64)
    this.enemies.add(enemy4)
    
    // 在悬浮平台上创建一个音忍者 (x: 17瓦片, y: 11瓦片) - 调整到新平台高度
    const enemy5 = new SoundNinja(this, 17 * 64, 11 * 64)
    this.enemies.add(enemy5)
  }

  // 创建背景
  createBackground() {
    // 使用沙漠遗迹背景
    let backgroundKey = "desert_ruins_background"
    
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
    this.map = this.make.tilemap({ key: "level2_map" })
    
    // 添加瓦片集
    this.desertGroundTileset = this.map.addTilesetImage("desert_ruins_ground", "desert_ruins_ground")
    
    // 创建地面层
    this.groundLayer = this.map.createLayer("ground", this.desertGroundTileset, 0, 0)
    
    // 设置碰撞 - 排除空白瓦片
    this.groundLayer.setCollisionByExclusion([-1])
  }

  // 创建装饰元素
  createDecorations() {
    // 在不同平台上添加沙漠装饰元素
    
    // 左侧入口平台的装饰
    const pillar1 = this.add.image(2 * 64, 17 * 64, "desert_pillar_variant_1")
    pillar1.setOrigin(0.5, 1)
    pillar1.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar1)
    
    const pillar2 = this.add.image(6 * 64, 17 * 64, "desert_pillar_variant_2")
    pillar2.setOrigin(0.5, 1)
    pillar2.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar2)
    
    // 第一个石台的装饰 - 调整到新高度
    const pillar3 = this.add.image(11 * 64, 16 * 64, "desert_pillar_variant_3")
    pillar3.setOrigin(0.5, 1)
    pillar3.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar3)
    
    const pillar4 = this.add.image(14 * 64, 16 * 64, "desert_pillar_variant_1")
    pillar4.setOrigin(0.5, 1)
    pillar4.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar4)
    
    // 中央高台的装饰 - 调整到新高度
    const pillar5 = this.add.image(19 * 64, 14 * 64, "desert_pillar_variant_2")
    pillar5.setOrigin(0.5, 1)
    pillar5.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar5)
    
    const pillar6 = this.add.image(24 * 64, 14 * 64, "desert_pillar_variant_3")
    pillar6.setOrigin(0.5, 1)
    pillar6.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar6)
    
    // 第二个石台的装饰 - 调整到新高度
    const pillar7 = this.add.image(29 * 64, 15 * 64, "desert_pillar_variant_1")
    pillar7.setOrigin(0.5, 1)
    pillar7.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar7)
    
    const pillar8 = this.add.image(32 * 64, 15 * 64, "desert_pillar_variant_2")
    pillar8.setOrigin(0.5, 1)
    pillar8.setScale(0.35) // 统一缩放比例
    this.decorations.add(pillar8)
    
    // 悬浮平台的装饰 - 调整到新高度
    const pillar9 = this.add.image(8 * 64, 14 * 64, "desert_pillar_variant_3")
    pillar9.setOrigin(0.5, 1)
    pillar9.setScale(0.25) // 悬浮平台的装饰稍小
    this.decorations.add(pillar9)
    
    const pillar10 = this.add.image(17 * 64, 11 * 64, "desert_pillar_variant_1")
    pillar10.setOrigin(0.5, 1)
    pillar10.setScale(0.25) // 悬浮平台的装饰稍小
    this.decorations.add(pillar10)
  }
}