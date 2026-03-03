import Phaser from 'phaser'
import { screenSize } from './gameConfig.json'

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super({
      key: "CharacterSelectScene",
    })
    this.selectedCharacterIndex = 0 // 当前选中的角色索引：0-佐助，1-鸣人，2-卡卡西
    this.isSelecting = false // 防止重复选择
  }

  init() {
    this.selectedCharacterIndex = 0
    this.isSelecting = false
  }

  // 资源已在 Preloader 中加载，无需重复加载

  create() {
    // 确保清理所有可能残留的UI场景
    this.cleanupUIScenes()
    
    this.createBackground()
    this.createTitle()
    this.createCharacterDisplay()
    this.createUI()
    this.setupInputs()
    this.playBackgroundMusic()
    
    // 初始化选中状态
    this.updateSelection()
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

  createBackground() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 创建背景，填满整个屏幕
    this.background = this.add.image(screenWidth / 2, screenHeight / 2, "select_background")
    this.background.setDisplaySize(screenWidth, screenHeight)
  }

  createTitle() {
    const screenWidth = screenSize.width.value
    
    // 创建标题文字
    this.titleText = this.add.text(screenWidth / 2, 80, 'SELECT CHARACTER', {
      fontFamily: 'RetroPixel, monospace',
      fontSize: Math.min(screenWidth / 15, 48) + 'px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    
    // 标题发光效果
    this.titleText.setShadow(0, 0, '#ffff00', 8)
  }

  createCharacterDisplay() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 角色信息
    this.characters = [
      {
        name: "SASUKE",
        key: "sasuke_select",
        description: "Master of Lightning Style\nChidori & Sharingan",
        playerClass: "SasukePlayer"
      },
      {
        name: "NARUTO", 
        key: "naruto_select",
        description: "Nine-Tails Jinchuriki\nRasengan & Shadow Clone",
        playerClass: "NarutoPlayer"
      },
      {
        name: "KAKASHI",
        key: "kakashi_select", 
        description: "The Copy Ninja\nChidori & Sharingan Master",
        playerClass: "KakashiPlayer"
      }
    ]
    
    // 角色展示位置
    const characterY = screenHeight * 0.5
    const characterSpacing = screenWidth / 4
    const startX = screenWidth / 2 - characterSpacing
    
    this.characterSprites = []
    this.characterNames = []
    this.characterDescriptions = []
    this.selectionFrames = []
    this.characterBorders = []  // 新增：角色外框数组
    this.characterContainers = []  // 新增：角色容器数组
    
    this.characters.forEach((character, index) => {
      const x = startX + (index * characterSpacing)
      
      // 角色图片
      const sprite = this.add.image(x, characterY, character.key)
      const scale = Math.min(200 / sprite.width, 300 / sprite.height)
      sprite.setScale(scale)
      sprite.setOrigin(0.5, 0.5)
      this.characterSprites.push(sprite)
      
      // 计算统一的外框尺寸
      const frameWidth = 220  // 统一宽度
      const frameHeight = 300  // 统一高度
      
      // 创建角色外框 - 默认状态
      const border = this.add.graphics()
      border.lineStyle(3, 0x666666, 0.8)  // 默认深灰色边框
      border.strokeRoundedRect(
        x - frameWidth/2, 
        characterY - frameHeight/2, 
        frameWidth, 
        frameHeight, 
        10  // 圆角
      )
      this.characterBorders.push(border)
      
      // 角色名字
      const nameText = this.add.text(x, characterY + 180, character.name, {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '24px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      this.characterNames.push(nameText)
      
      // 角色描述
      const descText = this.add.text(x, characterY + 220, character.description, {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '14px',
        fill: '#cccccc',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center',
        wordWrap: { width: 200 }
      }).setOrigin(0.5, 0.5)
      this.characterDescriptions.push(descText)
      
      // 选择框（高亮时显示）
      const frame = this.add.graphics()
      frame.lineStyle(4, 0xffff00, 1)
      frame.strokeRoundedRect(
        x - frameWidth/2, 
        characterY - frameHeight/2, 
        frameWidth, 
        frameHeight, 
        10
      )
      frame.setVisible(false)
      this.selectionFrames.push(frame)
      
      // 创建交互区域
      const container = this.add.zone(x, characterY, frameWidth, frameHeight)
      container.setInteractive()
      this.characterContainers.push(container)
    })
  }

  createUI() {
    const screenWidth = screenSize.width.value
    const screenHeight = screenSize.height.value
    
    // 操作提示
    this.controlsText = this.add.text(screenWidth / 2, screenHeight - 100, 
      'A/D: Select Character    ENTER/SPACE: Confirm', {
      fontFamily: 'RetroPixel, monospace',
      fontSize: '18px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    
    // 闪烁动画
    this.tweens.add({
      targets: this.controlsText,
      alpha: 0.5,
      duration: 1000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
  }

  setupInputs() {
    // 键盘输入
    this.cursors = this.input.keyboard.createCursorKeys()
    this.aKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A)
    this.dKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    
    // 鼠标交互 - 使用新的交互区域
    this.characterContainers.forEach((container, index) => {
      // 鼠标点击
      container.on('pointerdown', () => {
        if (!this.isSelecting) {
          this.selectedCharacterIndex = index
          this.updateSelection()
          this.selectCharacter()
        }
      })
      
      // 鼠标悬停 - hover效果
      container.on('pointerover', () => {
        if (!this.isSelecting && index !== this.selectedCharacterIndex) {
          this.showHoverEffect(index)
        }
      })
      
      // 鼠标离开 - 取消hover效果
      container.on('pointerout', () => {
        if (!this.isSelecting && index !== this.selectedCharacterIndex) {
          this.hideHoverEffect(index)
        }
      })
    })
  }

  // 显示hover效果
  showHoverEffect(index) {
    const border = this.characterBorders[index]
    const sprite = this.characterSprites[index]
    const nameText = this.characterNames[index]
    
    // 外框变亮变粗
    border.clear()
    border.lineStyle(4, 0xaaaaaa, 1)  // 亮灰色，更粗
    const x = this.characterContainers[index].x
    const y = this.characterContainers[index].y
    border.strokeRoundedRect(x - 110, y - 150, 220, 300, 10)
    
    // 角色图片轻微放大和变亮
    const baseScale = Math.min(200 / sprite.width, 300 / sprite.height)
    sprite.setScale(baseScale * 1.05)
    sprite.setTint(0xf0f0f0)
    
    // 名字变亮
    nameText.setFill('#f0f0f0')
  }

  // 隐藏hover效果
  hideHoverEffect(index) {
    const border = this.characterBorders[index]
    const sprite = this.characterSprites[index]
    const nameText = this.characterNames[index]
    
    // 恢复外框默认状态
    border.clear()
    border.lineStyle(3, 0x666666, 0.8)  // 默认深灰色
    const x = this.characterContainers[index].x
    const y = this.characterContainers[index].y
    border.strokeRoundedRect(x - 110, y - 150, 220, 300, 10)
    
    // 恢复角色图片默认状态
    const baseScale = Math.min(200 / sprite.width, 300 / sprite.height)
    sprite.setScale(baseScale)
    sprite.clearTint()
    
    // 恢复名字默认颜色
    nameText.setFill('#ffffff')
  }

  playBackgroundMusic() {
    // 这里可以添加角色选择背景音乐
    // this.backgroundMusic = this.sound.add("character_select_theme", {
    //   volume: 0.6,
    //   loop: true
    // })
    // this.backgroundMusic.play()
  }

  update() {
    if (this.isSelecting) return
    
    // 左右选择角色
    if (Phaser.Input.Keyboard.JustDown(this.cursors.left) || Phaser.Input.Keyboard.JustDown(this.aKey)) {
      this.selectedCharacterIndex = (this.selectedCharacterIndex - 1 + this.characters.length) % this.characters.length
      this.updateSelection()
      this.playSelectSound()
    } else if (Phaser.Input.Keyboard.JustDown(this.cursors.right) || Phaser.Input.Keyboard.JustDown(this.dKey)) {
      this.selectedCharacterIndex = (this.selectedCharacterIndex + 1) % this.characters.length
      this.updateSelection()
      this.playSelectSound()
    }
    
    // 确认选择
    if (Phaser.Input.Keyboard.JustDown(this.enterKey) || Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.selectCharacter()
    }
  }

  updateSelection() {
    // 隐藏所有选择框
    this.selectionFrames.forEach(frame => frame.setVisible(false))
    
    // 显示当前选中的选择框
    this.selectionFrames[this.selectedCharacterIndex].setVisible(true)
    
    // 重置所有角色的外框、颜色和缩放
    this.characterSprites.forEach((sprite, index) => {
      if (index !== this.selectedCharacterIndex) {
        // 恢复非选中角色的默认状态
        this.hideHoverEffect(index)
      }
    })
    
    // 高亮当前选中角色的外框
    const selectedBorder = this.characterBorders[this.selectedCharacterIndex]
    selectedBorder.clear()
    selectedBorder.lineStyle(5, 0xffaa00, 1)  // 金黄色粗边框
    const x = this.characterContainers[this.selectedCharacterIndex].x
    const y = this.characterContainers[this.selectedCharacterIndex].y
    selectedBorder.strokeRoundedRect(x - 110, y - 150, 220, 300, 10)
    
    // 高亮当前选中的角色
    const selectedSprite = this.characterSprites[this.selectedCharacterIndex]
    selectedSprite.setTint(0xffffaa)
    const baseScale = Math.min(200 / selectedSprite.width, 300 / selectedSprite.height)
    selectedSprite.setScale(baseScale * 1.1)
    
    // 高亮角色名字
    this.characterNames.forEach((nameText, index) => {
      if (index === this.selectedCharacterIndex) {
        nameText.setFill('#ffff00')
        nameText.setShadow(0, 0, '#ffffff', 4)
      } else {
        nameText.setFill('#ffffff')
        nameText.setShadow(0, 0, '#000000', 0)
      }
    })
  }

  playSelectSound() {
    if (this.sound.get("ui_select_sound")) {
      this.sound.play("ui_select_sound", { volume: 0.3 })
    }
  }

  playConfirmSound() {
    if (this.sound.get("ui_confirm_sound")) {
      this.sound.play("ui_confirm_sound", { volume: 0.3 })
    }
  }

  selectCharacter() {
    if (this.isSelecting) return
    
    this.isSelecting = true
    this.playConfirmSound()
    
    const selectedCharacter = this.characters[this.selectedCharacterIndex]
    
    // 停止背景音乐
    if (this.backgroundMusic) {
      this.backgroundMusic.stop()
    }
    
    // 保存选中的角色到游戏数据
    this.registry.set('selectedCharacter', selectedCharacter.playerClass)
    
    // 角色选择确认动画
    const selectedSprite = this.characterSprites[this.selectedCharacterIndex]
    this.tweens.add({
      targets: selectedSprite,
      scaleX: selectedSprite.scaleX * 1.2,
      scaleY: selectedSprite.scaleY * 1.2,
      duration: 300,
      yoyo: true,
      onComplete: () => {
        // 淡出效果后进入第一关
        this.cameras.main.fadeOut(500, 0, 0, 0)
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start("Level1Scene")
        })
      }
    })
    
    // 显示确认文字
    const confirmText = this.add.text(screenSize.width.value / 2, screenSize.height.value - 150, 
      `${selectedCharacter.name} SELECTED!`, {
      fontFamily: 'RetroPixel, monospace',
      fontSize: '28px',
      fill: '#ffff00',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5, 0.5)
    
    // 确认文字闪烁效果
    this.tweens.add({
      targets: confirmText,
      alpha: 0.3,
      duration: 150,
      yoyo: true,
      repeat: 3
    })
  }
}