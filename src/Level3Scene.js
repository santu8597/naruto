import { BaseLevelScene } from './BaseLevelScene.js'
import { KakashiPlayer } from './KakashiPlayer.js'
import { SoundNinja } from './SoundNinja.js'

export class Level3Scene extends BaseLevelScene {
  constructor() {
    super({
      key: "Level3Scene",
    })
  }

  create() {
    // 设置初始化标志
    this.isInitialized = false
    
    try {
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
      }).catch(error => {
        console.error('Error creating Level3Scene:', error)
        // 即使出错也要标记为初始化，避免卡住
        this.isInitialized = true
      })
    } catch (error) {
      console.error('Synchronous error in Level3Scene create:', error)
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
    this.mapWidth = 40 * 64  // 40瓦片宽
    this.mapHeight = 22 * 64 // 22瓦片高
  }

  // 创建玩家
  async createPlayer() {
    // 玩家出生在左侧入口 (x: 3瓦片, y: 19瓦片)
    const playerX = 3 * 64
    const playerY = 19 * 64
    
    // 根据选择的角色创建玩家
    const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
    this.player = await this.createPlayerByType(selectedCharacter, playerX, playerY)
  }

  // 创建敌人
  createEnemies() {
    // 在下层平台上创建敌人
    const enemy1 = new SoundNinja(this, 11 * 64, 17 * 64)
    this.enemies.add(enemy1)
    
    const enemy2 = new SoundNinja(this, 19 * 64, 18 * 64)
    this.enemies.add(enemy2)
    
    // 在中层主平台上创建多个敌人
    const enemy3 = new SoundNinja(this, 21 * 64, 13 * 64)
    this.enemies.add(enemy3)
    
    const enemy4 = new SoundNinja(this, 25 * 64, 13 * 64)
    this.enemies.add(enemy4)
    
    // 在高层平台上创建敌人
    const enemy5 = new SoundNinja(this, 15 * 64, 10 * 64)
    this.enemies.add(enemy5)
    
    const enemy6 = new SoundNinja(this, 25 * 64, 9 * 64)
    this.enemies.add(enemy6)
    
    // 在右侧下层创建敌人
    const enemy7 = new SoundNinja(this, 33 * 64, 17 * 64)
    this.enemies.add(enemy7)
    
    // 在最高层创建一个强敌
    const enemy8 = new SoundNinja(this, 23 * 64, 6 * 64)
    this.enemies.add(enemy8)
  }

  // 创建背景
  createBackground() {
    // 使用雷电神殿背景
    let backgroundKey = "thunder_temple_background"
    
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
    this.map = this.make.tilemap({ key: "level3_map" })
    
    // 添加瓦片集
    this.thunderGroundTileset = this.map.addTilesetImage("thunder_temple_ground", "thunder_temple_ground")
    
    // 创建地面层
    this.groundLayer = this.map.createLayer("ground", this.thunderGroundTileset, 0, 0)
    
    // 设置碰撞 - 排除空白瓦片
    this.groundLayer.setCollisionByExclusion([-1])
  }

  // 创建装饰元素
  createDecorations() {
    // 在不同平台上添加雷电水晶装饰元素
    
    // 左侧入口的装饰
    const crystal1 = this.add.image(2 * 64, 19 * 64, "thunder_crystal_variant_1")
    crystal1.setOrigin(0.5, 1)
    crystal1.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal1)
    
    const crystal2 = this.add.image(5 * 64, 19.5 * 64, "thunder_crystal_variant_2")
    crystal2.setOrigin(0.5, 1)
    crystal2.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal2)
    
    // 下层平台的装饰
    const crystal3 = this.add.image(9 * 64, 17 * 64, "thunder_crystal_variant_3")
    crystal3.setOrigin(0.5, 1)
    crystal3.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal3)
    
    const crystal4 = this.add.image(17 * 64, 18 * 64, "thunder_crystal_variant_1")
    crystal4.setOrigin(0.5, 1)
    crystal4.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal4)
    
    // 中层平台的装饰
    const crystal5 = this.add.image(13 * 64, 14 * 64, "thunder_crystal_variant_2")
    crystal5.setOrigin(0.5, 1)
    crystal5.setScale(0.35) // 统一缩放比例
    this.decorations.add(crystal5)
    
    const crystal6 = this.add.image(20 * 64, 13 * 64, "thunder_crystal_variant_3")
    crystal6.setOrigin(0.5, 1)
    crystal6.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal6)
    
    const crystal7 = this.add.image(27 * 64, 13.5 * 64, "thunder_crystal_variant_1")
    crystal7.setOrigin(0.5, 1)
    crystal7.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal7)
    
    // 高层平台的装饰
    const crystal8 = this.add.image(14 * 64, 10 * 64, "thunder_crystal_variant_2")
    crystal8.setOrigin(0.5, 1)
    crystal8.setScale(0.3) // 高层装饰稍小
    this.decorations.add(crystal8)
    
    const crystal9 = this.add.image(24 * 64, 9 * 64, "thunder_crystal_variant_3")
    crystal9.setOrigin(0.5, 1)
    crystal9.setScale(0.3) // 高层装饰稍小
    this.decorations.add(crystal9)
    
    // 最高层的装饰
    const crystal10 = this.add.image(22 * 64, 6 * 64, "thunder_crystal_variant_1")
    crystal10.setOrigin(0.5, 1)
    crystal10.setScale(0.25) // 最高层装饰最小
    this.decorations.add(crystal10)
    
    // 右侧区域的装饰
    const crystal11 = this.add.image(32 * 64, 17 * 64, "thunder_crystal_variant_2")
    crystal11.setOrigin(0.5, 1)
    crystal11.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal11)
    
    const crystal12 = this.add.image(38 * 64, 18.5 * 64, "thunder_crystal_variant_3")
    crystal12.setOrigin(0.5, 1)
    crystal12.setScale(0.4) // 统一缩放比例
    this.decorations.add(crystal12)
  }
}