import Phaser from 'phaser'
import { screenSize } from './gameConfig.json'

export class TitleScreen extends Phaser.Scene {
  constructor() {
    super({
      key: "TitleScreen",
    })
    this.isStarting = false
  }

  init() {
    this.isStarting = false
  }

  // 资源已在 Preloader 中加载，无需重复加载

  create() {
    // 确保清理所有可能残留的UI场景
    this.cleanupUIScenes()
    
    // 创建背景
    this.createBackground()
    // 创建角色
    this.createCharacters()
    // 创建UI
    this.createUI()
    this.setupInputs()
    this.playBackgroundMusic()
  }

  cleanupUIScenes() {
    // 停止所有可能残留的UI场景
    try {
      this.scene.stop("UIScene")
      this.scene.stop("PauseUIScene")
      this.scene.stop("VictoryUIScene")
      this.scene.stop("GameOverUIScene")
      this.scene.stop("GameCompleteUIScene")
    } catch (error) {
      // 忽略停止不存在场景的错误
      console.log("Cleanup UI scenes completed")
    }
  }

  // 创建背景（使用纯净背景）
  createBackground() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 计算背景缩放
    const bgImage = this.add.image(0, 0, "clean_background").setOrigin(0, 0)
    const bgScaleX = screenWidth / bgImage.width
    const bgScaleY = screenHeight / bgImage.height
    const bgScale = Math.max(bgScaleX, bgScaleY) // 使用较大的缩放比例确保完全覆盖
    
    bgImage.setScale(bgScale)
    
    // 居中背景
    bgImage.x = (screenWidth - bgImage.width * bgScale) / 2
    bgImage.y = (screenHeight - bgImage.height * bgScale) / 2
  }

  // 创建角色（鸣人和佐助）
  createCharacters() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 创建鸣人（右侧）
    this.narutoSprite = this.add.image(screenWidth * 0.8, screenHeight * 0.7, "naruto_pose")
    const narutoScale = (screenHeight * 0.35) / this.narutoSprite.height // 约35%屏幕高度
    this.narutoSprite.setScale(narutoScale)
    this.narutoSprite.setFlipX(true) // 镜像翻转，让鸣人面向标题
    this.narutoSprite.setOrigin(0.5, 1) // 底部对齐
    
    // 创建佐助（左侧）
    this.sasukeSprite = this.add.image(screenWidth * 0.2, screenHeight * 0.7, "sasuke_pose")
    const sasukeScale = (screenHeight * 0.35) / this.sasukeSprite.height // 与鸣人相同高度
    this.sasukeSprite.setScale(sasukeScale)
    this.sasukeSprite.setOrigin(0.5, 1) // 底部对齐
    
    // 添加角色呼吸动画效果
    this.tweens.add({
      targets: this.narutoSprite,
      scaleX: narutoScale * 1.02,
      scaleY: narutoScale * 1.02,
      duration: 2000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
    
    this.tweens.add({
      targets: this.sasukeSprite,
      scaleX: sasukeScale * 1.02,
      scaleY: sasukeScale * 1.02,
      duration: 2200,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
  }

  createUI() {
    this.createGameTitle()
    this.createPressEnterText()
  }

  createGameTitle() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    this.gameTitle = this.add.image(screenWidth / 2, screenHeight * 0.35, "ninja_game_title")
    
    const maxTitleWidth = screenWidth * 0.7
    const maxTitleHeight = screenHeight * 0.6

    if (this.gameTitle.width / this.gameTitle.height > maxTitleWidth / maxTitleHeight) {
        this.gameTitle.setScale(maxTitleWidth / this.gameTitle.width)
    } else {
        this.gameTitle.setScale(maxTitleHeight / this.gameTitle.height)
    }
    // 确保顶部距离为50px
    this.gameTitle.y = 50 + this.gameTitle.displayHeight / 2
  }

  createPressEnterText() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 创建PRESS ENTER文字（居中靠下）
    this.pressEnterText = this.add.text(screenWidth / 2, screenHeight * 0.75, 'PRESS ENTER TO START', {
      fontFamily: 'RetroPixel, monospace',
      fontSize: Math.min(screenWidth / 20, 48) + 'px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 10,
      align: 'center'
    }).setOrigin(0.5, 0.5)

    // 确保底部距离为80px
    this.pressEnterText.y = screenHeight - 80 - this.pressEnterText.displayHeight / 2

    // 添加闪烁动画
    this.tweens.add({
      targets: this.pressEnterText,
      alpha: 0.3,
      duration: 1000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
    

  }

  // 设置输入监听
  setupInputs() {
    // Enter键
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    
    // 鼠标点击
    this.input.on('pointerdown', () => {
      this.startGame()
    })
    
    // 键盘监听
    this.input.keyboard.on('keydown', (event) => {
      if (event.code === 'Enter' || event.code === 'Space') {
        this.startGame()
      }
    })
  }

  // 播放背景音乐
  playBackgroundMusic() {
    this.backgroundMusic = this.sound.add("ninja_adventure_theme", {
      volume: 0.6,
      loop: true
    })
    this.backgroundMusic.play()
  }

  // 开始游戏
  startGame() {
    if (this.isStarting) return
    
    this.isStarting = true
    
    // 播放点击音效
    this.sound.play("ui_click_sound", { volume: 0.3 })
    
    // 停止背景音乐
    if (this.backgroundMusic) {
      this.backgroundMusic.stop()
    }
    
    // 渐出效果后进入角色选择场景
    this.cameras.main.fadeOut(500, 0, 0, 0)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start("CharacterSelectScene")
    })
  }

  update() {
    // 检查Enter键或Space键
    if (Phaser.Input.Keyboard.JustDown(this.enterKey) || Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.startGame()
    }
  }
}