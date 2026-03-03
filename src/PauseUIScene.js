import Phaser from 'phaser'
import { screenSize } from './gameConfig.json'

export class PauseUIScene extends Phaser.Scene {
  constructor() {
    super({
      key: "PauseUIScene",
    })
  }

  init(data) {
    this.currentLevelKey = data.currentLevelKey || "Level1Scene"
  }

  create() {
    // 创建半透明背景遮罩
    this.createBackgroundOverlay()
    
    // 创建暂停UI
    this.createPauseUI()
    
    // 设置输入控制
    this.setupInputs()
  }

  createBackgroundOverlay() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 创建半透明黑色遮罩
    this.overlay = this.add.graphics()
    this.overlay.fillStyle(0x000000, 0.7)
    this.overlay.fillRect(0, 0, screenWidth, screenHeight)
    this.overlay.setInteractive()
  }

  createPauseUI() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value

    // 创建暂停面板背景 - 使用Graphics
    const panelBackground = this.add.graphics()
    panelBackground.fillStyle(0x1a1a1a, 0.95)
    panelBackground.fillRoundedRect(-200, -150, 400, 300, 20)
    panelBackground.lineStyle(4, 0x4a90e2, 1)
    panelBackground.strokeRoundedRect(-200, -150, 400, 300, 20)
    panelBackground.setPosition(screenWidth / 2, screenHeight / 2)

    // 暂停标题
    this.createPauseTitle()
    
    // 创建按钮区域
    this.createButtonSection()
  }

  createPauseTitle() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    let titleText
    try {
      titleText = this.add.text(screenWidth / 2, screenHeight / 2 - 80, 'GAME PAUSED', {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '36px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4,
        align: 'center'
      }).setOrigin(0.5, 0.5)
    } catch (error) {
      console.warn('Error creating pause title text:', error)
      titleText = this.add.text(screenWidth / 2, screenHeight / 2 - 80, 'GAME PAUSED', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '36px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4,
        align: 'center'
      }).setOrigin(0.5, 0.5)
    }
    
    // 标题发光效果
    titleText.setShadow(0, 0, '#4a90e2', 8)
    
    this.titleText = titleText
  }

  createButtonSection() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value

    // 继续游戏按钮
    const resumeButton = this.createButton(
      screenWidth / 2, 
      screenHeight / 2 - 10, 
      'CONTINUE GAME', 
      () => {
        this.resumeGame()
      }
    )
    
    // 回到首页按钮
    const homeButton = this.createButton(
      screenWidth / 2, 
      screenHeight / 2 + 60, 
      'BACK TO MENU', 
      () => {
        this.backToMenu()
      }
    )

    // 存储按钮引用
    this.resumeButton = resumeButton
    this.homeButton = homeButton
  }

  createButton(x, y, text, callback) {
    // 创建按钮背景
    const buttonBg = this.add.graphics()
    buttonBg.fillStyle(0x333333, 0.9)
    buttonBg.fillRoundedRect(-140, -30, 280, 60, 10)
    buttonBg.lineStyle(2, 0x666666, 1)
    buttonBg.strokeRoundedRect(-140, -30, 280, 60, 10)
    buttonBg.setPosition(x, y)

    // 按钮文字
    let buttonText
    try {
      buttonText = this.add.text(x, y, text, {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '20px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
        align: 'center'
      }).setOrigin(0.5, 0.5)
    } catch (error) {
      console.warn('Error creating button text:', error)
      buttonText = this.add.text(x, y, text, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '20px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
        align: 'center'
      }).setOrigin(0.5, 0.5)
    }

    // 创建交互区域
    const buttonZone = this.add.zone(x, y, 280, 60)
    buttonZone.setInteractive()
      .on('pointerdown', () => {
        // 按下效果
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scaleX: 0.95,
          scaleY: 0.95,
          duration: 100,
          yoyo: true,
          onComplete: () => {
            callback()
          }
        })
        
        // 播放点击音效
        if (this.sound.get("ui_click_sound")) {
          this.sound.play("ui_click_sound", { volume: 0.3 })
        }
      })
      .on('pointerover', () => {
        // 悬停效果
        buttonBg.clear()
        buttonBg.fillStyle(0x4a90e2, 0.9)
        buttonBg.fillRoundedRect(-140, -30, 280, 60, 10)
        buttonBg.lineStyle(2, 0x6bb6ff, 1)
        buttonBg.strokeRoundedRect(-140, -30, 280, 60, 10)
        buttonText.setFill('#ffff00')
        
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scaleX: 1.05,
          scaleY: 1.05,
          duration: 200,
          ease: 'Back.easeOut'
        })
      })
      .on('pointerout', () => {
        // 离开效果
        buttonBg.clear()
        buttonBg.fillStyle(0x333333, 0.9)
        buttonBg.fillRoundedRect(-140, -30, 280, 60, 10)
        buttonBg.lineStyle(2, 0x666666, 1)
        buttonBg.strokeRoundedRect(-140, -30, 280, 60, 10)
        buttonText.setFill('#ffffff')
        
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scaleX: 1,
          scaleY: 1,
          duration: 200,
          ease: 'Back.easeOut'
        })
      })

    // 返回按钮组件
    return {
      bg: buttonBg,
      text: buttonText,
      zone: buttonZone
    }
  }

  setupInputs() {
    // ESC键继续游戏
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    
    // 空格键继续游戏
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    
    // Enter键继续游戏
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
  }

  resumeGame() {
    // 恢复当前关卡场景
    this.scene.resume(this.currentLevelKey)
    
    // 关闭暂停UI
    this.scene.stop()
  }

  backToMenu() {
    // 停止当前关卡场景
    this.scene.stop(this.currentLevelKey)
    
    // 停止UIScene（这是导致UI元素残留的原因）
    this.scene.stop("UIScene")
    
    // 停止背景音乐
    this.sound.stopAll()
    
    // 关闭暂停UI
    this.scene.stop()
    
    // 返回标题屏幕
    this.scene.start("TitleScreen")
  }

  update() {
    // 键盘快捷键
    if (Phaser.Input.Keyboard.JustDown(this.escKey) || 
        Phaser.Input.Keyboard.JustDown(this.spaceKey) || 
        Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      this.resumeGame()
    }
  }
}