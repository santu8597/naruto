import Phaser from 'phaser'
import { screenSize } from './gameConfig.json'

export class GameCompleteUIScene extends Phaser.Scene {
  constructor() {
    super({
      key: "GameCompleteUIScene",
    })
  }

  init(data) {
    this.currentLevelKey = data.currentLevelKey
  }

  create() {
    // 暂停主游戏场景
    this.scene.pause(this.currentLevelKey)
    
    // 创建半透明黑色遮罩
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    this.add.rectangle(screenWidth / 2, screenHeight / 2, screenWidth, screenHeight, 0x000000, 0.7)
    
    // Game Complete 文字
    this.completeText = this.add.text(screenWidth / 2, screenHeight / 2 - 100, 'GAME COMPLETE!', {
      fontFamily: 'RetroPixel, monospace',
      fontSize: '64px',
      fill: '#ffd700',
      stroke: '#000000',
      strokeThickness: 8,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    
    // 恭喜文字
    this.congratsText = this.add.text(screenWidth / 2, screenHeight / 2 - 20, 'Congratulations, Ninja!', {
      fontFamily: 'RetroPixel, monospace',
      fontSize: '32px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    
    // 返回主菜单提示
    this.menuText = this.add.text(screenWidth / 2, screenHeight / 2 + 80, 'PRESS ENTER TO RETURN TO MENU', {
      fontFamily: 'RetroPixel, monospace',
      fontSize: '24px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    
    // 添加闪烁动画
    this.tweens.add({
      targets: this.menuText,
      alpha: 0.3,
      duration: 1000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
    
    // 添加庆祝动画
    this.tweens.add({
      targets: this.completeText,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 1500,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
    
    // 设置输入监听
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.enterKey) || Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.returnToMenu()
    }
  }

  returnToMenu() {
    // 播放点击音效
    this.sound.play("ui_click_sound", { volume: 0.3 })
    
    // 停止当前关卡的背景音乐
    const currentScene = this.scene.get(this.currentLevelKey)
    if (currentScene && currentScene.backgroundMusic) {
      currentScene.backgroundMusic.stop()
    }
    
    // 停止所有场景并返回标题屏幕
    this.scene.stop(this.currentLevelKey)
    this.scene.stop("UIScene")
    this.scene.stop()
    this.scene.start("TitleScreen")
  }
}