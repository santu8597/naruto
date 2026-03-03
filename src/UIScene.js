import Phaser from 'phaser'
import { screenSize } from './gameConfig.json'

export class UIScene extends Phaser.Scene {
  constructor() {
    super({
      key: "UIScene",
    })
  }

  // 资源已在 Preloader 中加载，无需重复加载

  create() {
    // 创建血量条
    this.createHealthBar()
    
    // 创建关卡显示
    this.createLevelDisplay()
    
    // 创建暂停按钮
    this.createPauseButton()
    
    // 创建操作提示
    this.createControlsHint()
    
    // 创建技能冷却显示
    this.createSkillCooldownDisplay()
    
    // 获取游戏场景的引用
    this.gameScene = this.getCurrentGameScene()
  }

  createHealthBar() {
    const screenWidth = screenSize.width.value
    
    // 血量条背景
    this.healthBarBg = this.add.graphics()
    this.healthBarBg.fillStyle(0x000000, 0.5)
    this.healthBarBg.fillRect(20, 20, 200, 20)
    
    // 血量条
    this.healthBar = this.add.graphics()
    
    // 血量文字
    try {
      this.healthText = this.add.text(25, 22, 'HEALTH', {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '16px',
        fill: '#ffffff'
      })
    } catch (error) {
      console.warn('Error creating health text:', error)
      this.healthText = this.add.text(25, 22, 'HEALTH', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        fill: '#ffffff'
      })
    }
  }

  createLevelDisplay() {
    const screenWidth = screenSize.width.value
    
    // 如果已有关卡文字，先清理
    if (this.levelText && this.levelText.destroy) {
      this.levelText.destroy()
      this.levelText = null
    }
    
    // 获取当前关卡数
    const currentLevel = this.getCurrentLevelNumber()
    console.log('Creating level display for level:', currentLevel)
    
    // 在顶部中间显示当前关卡
    try {
      this.levelText = this.add.text(screenWidth / 2, 25, 
        `LEVEL ${currentLevel}`, {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '20px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5, 0.5)
    } catch (error) {
      console.warn('Error creating level text with RetroPixel font:', error)
      this.levelText = this.add.text(screenWidth / 2, 25, 
        `LEVEL ${currentLevel}`, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '20px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5, 0.5)
    }
    
    console.log('Level display created:', this.levelText ? 'success' : 'failed')
  }

  createPauseButton() {
    const screenWidth = screenSize.width.value
    
    // 创建按钮背景 - 使用graphics而不是rexUI
    const buttonBg = this.add.graphics()
    buttonBg.fillStyle(0x333333, 0.8)
    buttonBg.fillRoundedRect(-40, -20, 80, 40, 8)
    buttonBg.lineStyle(2, 0x666666, 1)
    buttonBg.strokeRoundedRect(-40, -20, 80, 40, 8)
    buttonBg.setPosition(screenWidth - 60, 50)

    // 按钮文字
    let buttonText
    try {
      buttonText = this.add.text(screenWidth - 60, 50, 'PAUSE', {
        fontFamily: 'RetroPixel, monospace',
        fontSize: '14px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 0.5)
    } catch (error) {
      console.warn('Error creating pause button text:', error)
      buttonText = this.add.text(screenWidth - 60, 50, 'PAUSE', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 0.5)
    }

    // 创建交互区域 - 使用Zone
    const buttonZone = this.add.zone(screenWidth - 60, 50, 80, 40)
    buttonZone.setInteractive()
      .on('pointerdown', () => {
        this.pauseGame()
      })
      .on('pointerover', () => {
        // 悬停效果
        buttonBg.clear()
        buttonBg.fillStyle(0x4a90e2, 0.9)
        buttonBg.fillRoundedRect(-40, -20, 80, 40, 8)
        buttonBg.lineStyle(2, 0x6bb6ff, 1)
        buttonBg.strokeRoundedRect(-40, -20, 80, 40, 8)
        buttonText.setFill('#ffff00')
        
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scaleX: 1.1,
          scaleY: 1.1,
          duration: 200,
          ease: 'Back.easeOut'
        })
      })
      .on('pointerout', () => {
        // 离开效果
        buttonBg.clear()
        buttonBg.fillStyle(0x333333, 0.8)
        buttonBg.fillRoundedRect(-40, -20, 80, 40, 8)
        buttonBg.lineStyle(2, 0x666666, 1)
        buttonBg.strokeRoundedRect(-40, -20, 80, 40, 8)
        buttonText.setFill('#ffffff')
        
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scaleX: 1,
          scaleY: 1,
          duration: 200,
          ease: 'Back.easeOut'
        })
      })

    // 存储引用
    this.pauseButton = {
      buttonBg: buttonBg,
      buttonText: buttonText,
      zone: buttonZone
    }
  }

  pauseGame() {
    // 播放点击音效
    if (this.sound.get("ui_click_sound")) {
      this.sound.play("ui_click_sound", { volume: 0.3 })
    }
    
    // 获取当前游戏场景
    const gameScene = this.getCurrentGameScene()
    if (gameScene) {
      // 暂停游戏场景
      this.scene.pause(gameScene.scene.key)
      
      // 启动暂停UI场景
      this.scene.launch("PauseUIScene", { 
        currentLevelKey: gameScene.scene.key 
      })
    }
  }

  createControlsHint() {
    const screenWidth = screenSize.width.value
    
    // 在右上角显示操作提示（每行一个操作，右对齐）
    // 现在需要为暂停按钮让出空间，向下移动
    const controlsX = screenWidth - 20 // 右边距20px
    const controlsStartY = 100 // 顶部距离100px，为暂停按钮留出空间
    const lineHeight = 25 // 每行间距25px
    const fontSize = '14px'
    
    const controls = [
      'WASD/Arrow Keys: Move',
      'J: Punch', 
      'K: Kick',
      'L: Skill 1',
      'U: Skill 2',
      'ESC: Pause'
    ]
    
    // 创建每行控制说明文字 - 右上角显示
    controls.forEach((controlText, index) => {
      try {
        this.add.text(controlsX, controlsStartY + (index * lineHeight), controlText, {
          fontFamily: 'RetroPixel, monospace',
          fontSize: fontSize,
          fill: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2,
          align: 'right'
        }).setOrigin(1, 0) // 右对齐，顶部对齐
      } catch (error) {
        console.warn('Error creating control text:', error)
        this.add.text(controlsX, controlsStartY + (index * lineHeight), controlText, {
          fontFamily: 'Arial, sans-serif',
          fontSize: fontSize,
          fill: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2,
          align: 'right'
        }).setOrigin(1, 0) // 右对齐，顶部对齐
      }
    })
  }

  createSkillCooldownDisplay() {
    // 技能显示在create时动态创建，因为需要等待角色选择
    // 实际的技能图标将在updateSkillCooldownDisplay中动态创建
    this.skillIconsCreated = false
  }

  getCurrentGameScene() {
    // 获取当前活跃的游戏场景
    const scenes = ['Level1Scene', 'Level2Scene', 'Level3Scene']
    for (const sceneKey of scenes) {
      const scene = this.scene.get(sceneKey)
      if (scene && scene.scene.isActive()) {
        return scene
      }
    }
    return null
  }

  getCurrentLevelNumber() {
    if (!this.gameScene) return 1
    
    const sceneKey = this.gameScene.scene.key
    console.log('Getting level number for scene:', sceneKey)
    
    switch(sceneKey) {
      case 'Level1Scene': return 1
      case 'Level2Scene': return 2
      case 'Level3Scene': return 3
      default: return 1
    }
  }

  updateHealthBar(healthPercentage) {
    // 清除并重绘血量条
    this.healthBar.clear()
    
    // 根据血量百分比选择颜色
    let color = 0x00ff00 // 绿色
    if (healthPercentage < 30) {
      color = 0xff0000 // 红色
    } else if (healthPercentage < 60) {
      color = 0xffff00 // 黄色
    }
    
    this.healthBar.fillStyle(color)
    this.healthBar.fillRect(22, 22, (196 * healthPercentage / 100), 16)
  }

  update() {
    // 更新游戏场景引用
    this.gameScene = this.getCurrentGameScene()
    
    // 更新血量显示
    if (this.gameScene && this.gameScene.player) {
      const healthPercentage = this.gameScene.player.getHealthPercentage()
      this.updateHealthBar(healthPercentage)
      
      // 更新技能冷却显示
      this.updateSkillCooldownDisplay()
    }
    
    // 更新关卡显示
    this.updateLevelDisplay()
  }

  updateLevelDisplay() {
    const currentLevel = this.getCurrentLevelNumber()
    
    // 如果关卡文字不存在，重新创建
    if (!this.levelText || !this.levelText.active) {
      console.log('Level text missing, recreating...')
      this.createLevelDisplay()
    }
    
    if (this.levelText) {
      try {
        const newText = `LEVEL ${currentLevel}`
        if (this.levelText.text !== newText) {
          this.levelText.setText(newText)
          console.log('Level display updated to:', newText)
        }
      } catch (error) {
        console.warn('Error updating level text:', error)
        // 如果更新失败，尝试重新创建
        this.createLevelDisplay()
      }
    }
  }

  updateSkillCooldownDisplay() {
    if (!this.gameScene || !this.gameScene.player) return

    const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
    console.log('Current selected character:', selectedCharacter)

    // 如果技能UI还未创建，或者角色发生变化，则重新创建
    if (!this.skillIconsCreated || this.lastSelectedCharacter !== selectedCharacter) {
      // 清理之前的技能UI
      this.cleanupSkillIcons()
      
      try {
        this.createSkillIcons()
        this.skillIconsCreated = true
        this.lastSelectedCharacter = selectedCharacter
        console.log('Skill icons created for:', selectedCharacter)
      } catch (error) {
        console.error('Error creating skill icons:', error)
        // 如果创建失败，延迟重试
        this.time.delayedCall(500, () => {
          this.skillIconsCreated = false
        })
        return
      }
    }

    const player = this.gameScene.player
    
    // 根据角色类型更新对应的技能显示
    if (selectedCharacter === 'NarutoPlayer') {
      this.updateNarutoSkills(player)
    } else {
      // KakashiPlayer 和 SasukePlayer 都使用千鸟和写轮眼
      this.updateKakashiSasukeSkills(player)
    }
  }

  cleanupSkillIcons() {
    // 清理所有技能相关的UI元素
    if (this.skill1Icon) {
      this.skill1Icon.destroy()
      this.skill1Icon = null
    }
    if (this.skill1CooldownMask) {
      this.skill1CooldownMask.destroy()
      this.skill1CooldownMask = null
    }
    if (this.skill1CooldownText) {
      this.skill1CooldownText.destroy()
      this.skill1CooldownText = null
    }
    if (this.skill1KeyText) {
      this.skill1KeyText.destroy()
      this.skill1KeyText = null
    }
    if (this.skill2Icon) {
      this.skill2Icon.destroy()
      this.skill2Icon = null
    }
    if (this.skill2CooldownMask) {
      this.skill2CooldownMask.destroy()
      this.skill2CooldownMask = null
    }
    if (this.skill2CooldownText) {
      this.skill2CooldownText.destroy()
      this.skill2CooldownText = null
    }
    if (this.skill2KeyText) {
      this.skill2KeyText.destroy()
      this.skill2KeyText = null
    }
  }

  shutdown() {
    // 场景关闭时的清理工作
    console.log('UIScene shutting down')
    
    // 清理技能图标
    this.cleanupSkillIcons()
    
    // 清理关卡显示
    if (this.levelText) {
      this.levelText.destroy()
      this.levelText = null
    }
    
    // 重置状态
    this.skillIconsCreated = false
    this.lastSelectedCharacter = null
    this.gameScene = null
  }

  createSkillIcons() {
    const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
    console.log('Creating skill icons for character:', selectedCharacter)
    
    const iconSize = 45
    const iconSpacing = 55
    const startX = 20
    const startY = 110
    
    if (selectedCharacter === 'NarutoPlayer') {
      // 鸣人：螺旋丸 + 通灵术
      console.log('Creating Naruto skill icons')
      
      this.skill1Icon = this.add.image(startX, startY, 'rasengan_icon')
      this.skill1Icon.setDisplaySize(iconSize, iconSize)
      this.skill1Icon.setOrigin(0, 1)
      
      this.skill1CooldownMask = this.add.graphics()
      this.skill1CooldownText = this.add.text(startX + iconSize/2, startY - iconSize/2, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      
      this.skill1KeyText = this.add.text(startX + iconSize/2, startY - iconSize - 5, 'L', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '12px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 1)
      
      this.skill2Icon = this.add.image(startX + iconSpacing, startY, 'summoning_icon')
      this.skill2Icon.setDisplaySize(iconSize, iconSize)
      this.skill2Icon.setOrigin(0, 1)
      
      this.skill2CooldownMask = this.add.graphics()
      this.skill2CooldownText = this.add.text(startX + iconSpacing + iconSize/2, startY - iconSize/2, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      
      this.skill2KeyText = this.add.text(startX + iconSpacing + iconSize/2, startY - iconSize - 5, 'U', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '12px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 1)
    } else {
      // 卡卡西和佐助：千鸟 + 写轮眼
      console.log('Creating Kakashi/Sasuke skill icons')
      
      this.skill1Icon = this.add.image(startX, startY, 'chidori_icon')
      this.skill1Icon.setDisplaySize(iconSize, iconSize)
      this.skill1Icon.setOrigin(0, 1)
      
      this.skill1CooldownMask = this.add.graphics()
      this.skill1CooldownText = this.add.text(startX + iconSize/2, startY - iconSize/2, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      
      this.skill1KeyText = this.add.text(startX + iconSize/2, startY - iconSize - 5, 'L', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '12px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 1)
      
      this.skill2Icon = this.add.image(startX + iconSpacing, startY, 'sharingan_icon')
      this.skill2Icon.setDisplaySize(iconSize, iconSize)
      this.skill2Icon.setOrigin(0, 1)
      
      this.skill2CooldownMask = this.add.graphics()
      this.skill2CooldownText = this.add.text(startX + iconSpacing + iconSize/2, startY - iconSize/2, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 0.5)
      
      this.skill2KeyText = this.add.text(startX + iconSpacing + iconSize/2, startY - iconSize - 5, 'U', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '12px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
      }).setOrigin(0.5, 1)
    }
  }



  updateNarutoSkills(player) {
    // 检查必要的UI元素是否存在
    if (!this.skill1CooldownMask || !this.skill1CooldownText || 
        !this.skill2CooldownMask || !this.skill2CooldownText ||
        !this.skill1Icon || !this.skill2Icon) {
      return
    }

    const iconSize = 45
    const iconSpacing = 55
    const startX = 20
    const startY = 110
    
    // 更新螺旋丸冷却显示
    this.skill1CooldownMask.clear()
    if (player.canUseRasengan()) {
      try {
        this.skill1CooldownText.setText('')
        this.skill1Icon.setTint(0xffffff)
      } catch (error) {
        console.warn('Error updating rasengan skill display:', error)
      }
    } else {
      const remainingMs = player.getRasenganCooldownRemaining()
      const totalCooldown = player.rasenganCooldown
      const cooldownProgress = 1 - (remainingMs / totalCooldown)
      const remainingSeconds = Math.ceil(remainingMs / 1000)
      
      try {
        this.skill1CooldownText.setText(remainingSeconds.toString())
        this.skill1CooldownMask.fillStyle(0x000000, 0.7)
        this.drawCooldownMask(this.skill1CooldownMask, startX + iconSize/2, startY - iconSize/2, iconSize/2, cooldownProgress)
        this.skill1Icon.setTint(0x666666)
      } catch (error) {
        console.warn('Error updating rasengan cooldown display:', error)
      }
    }
    
    // 更新通灵术冷却显示
    this.skill2CooldownMask.clear()
    if (player.canUseSummoning()) {
      try {
        this.skill2CooldownText.setText('')
        this.skill2Icon.setTint(0xffffff)
      } catch (error) {
        console.warn('Error updating summoning skill display:', error)
      }
    } else {
      const remainingMs = player.getSummoningCooldownRemaining()
      const totalCooldown = player.summoningCooldown
      const cooldownProgress = 1 - (remainingMs / totalCooldown)
      const remainingSeconds = Math.ceil(remainingMs / 1000)
      
      try {
        this.skill2CooldownText.setText(remainingSeconds.toString())
        this.skill2CooldownMask.fillStyle(0x000000, 0.7)
        this.drawCooldownMask(this.skill2CooldownMask, startX + iconSpacing + iconSize/2, startY - iconSize/2, iconSize/2, cooldownProgress)
        this.skill2Icon.setTint(0x666666)
      } catch (error) {
        console.warn('Error updating summoning cooldown display:', error)
      }
    }
  }

  updateKakashiSasukeSkills(player) {
    // 检查必要的UI元素是否存在
    if (!this.skill1CooldownMask || !this.skill1CooldownText || 
        !this.skill2CooldownMask || !this.skill2CooldownText ||
        !this.skill1Icon || !this.skill2Icon) {
      return
    }

    const iconSize = 45
    const iconSpacing = 55
    const startX = 20
    const startY = 110
    
    // 更新千鸟冷却显示
    this.skill1CooldownMask.clear()
    if (player.canUseChidori()) {
      try {
        this.skill1CooldownText.setText('')
        this.skill1Icon.setTint(0xffffff)
      } catch (error) {
        console.warn('Error updating chidori skill display:', error)
      }
    } else {
      const remainingMs = player.getChidoriCooldownRemaining()
      const totalCooldown = player.chidoriCooldown
      const cooldownProgress = 1 - (remainingMs / totalCooldown)
      const remainingSeconds = Math.ceil(remainingMs / 1000)
      
      try {
        this.skill1CooldownText.setText(remainingSeconds.toString())
        this.skill1CooldownMask.fillStyle(0x000000, 0.7)
        this.drawCooldownMask(this.skill1CooldownMask, startX + iconSize/2, startY - iconSize/2, iconSize/2, cooldownProgress)
        this.skill1Icon.setTint(0x666666)
      } catch (error) {
        console.warn('Error updating chidori cooldown display:', error)
      }
    }
    
    // 更新写轮眼冷却显示
    this.skill2CooldownMask.clear()
    if (player.canUseSharingan()) {
      try {
        this.skill2CooldownText.setText('')
        this.skill2Icon.setTint(0xffffff)
      } catch (error) {
        console.warn('Error updating sharingan skill display:', error)
      }
    } else {
      const remainingMs = player.getSharinganCooldownRemaining()
      const totalCooldown = player.sharinganCooldown
      const cooldownProgress = 1 - (remainingMs / totalCooldown)
      const remainingSeconds = Math.ceil(remainingMs / 1000)
      
      try {
        this.skill2CooldownText.setText(remainingSeconds.toString())
        this.skill2CooldownMask.fillStyle(0x000000, 0.7)
        this.drawCooldownMask(this.skill2CooldownMask, startX + iconSpacing + iconSize/2, startY - iconSize/2, iconSize/2, cooldownProgress)
        this.skill2Icon.setTint(0x666666)
      } catch (error) {
        console.warn('Error updating sharingan cooldown display:', error)
      }
    }
  }

  // 绘制冷却扇形遮罩
  drawCooldownMask(graphics, centerX, centerY, radius, progress) {
    if (progress >= 1) return // 完全冷却完成，不显示遮罩
    
    graphics.beginPath()
    graphics.moveTo(centerX, centerY)
    
    // 从顶部开始（-90度），顺时针绘制扇形
    const startAngle = -Math.PI / 2 // -90度（顶部）
    const endAngle = startAngle + (2 * Math.PI * (1 - progress)) // 根据剩余冷却时间计算角度
    
    graphics.arc(centerX, centerY, radius, startAngle, endAngle, false)
    graphics.closePath()
    graphics.fillPath()
  }
}