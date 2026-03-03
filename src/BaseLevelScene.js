import Phaser from 'phaser'
import { KakashiPlayer } from './KakashiPlayer.js'
import { ToadSummon } from './ToadSummon.js'
import { SoundNinja } from './SoundNinja.js'
import { screenSize } from './gameConfig.json'

export class BaseLevelScene extends Phaser.Scene {
  constructor(config) {
    super(config)
  }

  // 关卡顺序清单
  static LEVEL_ORDER = [
    "Level1Scene",
    "Level2Scene",
    "Level3Scene"
  ]

  // 获取下一关场景的Key
  getNextLevelScene() {
    const currentIndex = BaseLevelScene.LEVEL_ORDER.indexOf(this.scene.key)
    if (currentIndex >= 0 && currentIndex < BaseLevelScene.LEVEL_ORDER.length - 1) {
      return BaseLevelScene.LEVEL_ORDER[currentIndex + 1]
    }
    return null
  }

  // 检查是否是最后一关
  isLastLevel() {
    const currentIndex = BaseLevelScene.LEVEL_ORDER.indexOf(this.scene.key)
    return currentIndex === BaseLevelScene.LEVEL_ORDER.length - 1
  }

  // 获取第一关场景的Key
  static getFirstLevelScene() {
    return BaseLevelScene.LEVEL_ORDER[0]
  }

  // 通用的创建方法
  async createBaseElements() {
    try {
      console.log('BaseLevelScene createBaseElements started')
      
      // 初始化gameCompleted标志
      this.gameCompleted = false

      // 设置地图尺寸
      console.log('Setting up map size...')
      this.setupMapSize()

      // 创建背景
      console.log('Creating background...')
      this.createBackground()

      // 创建地图
      console.log('Creating tile map...')
      this.createTileMap()

      // 创建装饰元素
      console.log('Creating decorations...')
      this.decorations = this.add.group()
      this.createDecorations()

      // 创建敌人
      console.log('Creating enemies...')
      this.enemies = this.add.group()
      this.createEnemies()

      // 创建召唤兽组
      this.summons = this.add.group()

      // 创建玩家
      console.log('Creating player...')
      await this.createPlayer()
      console.log('Player created successfully:', this.player ? 'Yes' : 'No')

      // 设置基础碰撞
      console.log('Setting up base collisions...')
      this.setupBaseCollisions()

      // 设置相机
      console.log('Setting up camera...')
      this.cameras.main.setBounds(0, 0, this.mapWidth, this.mapHeight)
      if (this.player) {
        this.cameras.main.startFollow(this.player)
        this.cameras.main.setLerp(0.1, 0.1)
        
        // 设置玩家的世界边界碰撞
        if (this.player.body) {
          this.player.body.setCollideWorldBounds(true)
        }
      }

      // 设置世界边界（side-scroll游戏只启用左/右/上的碰撞）
      this.physics.world.setBounds(0, 0, this.mapWidth, this.mapHeight, true, true, true, false)

      // 创建输入控制
      console.log('Setting up inputs...')
      this.setupInputs()

      // 设置攻击碰撞检测
      console.log('Setting up melee collision...')
      this.setupMeleeCollision()

      // 延迟启动UI，确保所有基础元素都已创建
      console.log('Delaying UI Scene launch...')
      this.time.delayedCall(200, () => {
        console.log('Launching UI Scene...')
        this.scene.launch("UIScene")
        console.log('BaseLevelScene createBaseElements completed')
      })
    } catch (error) {
      console.error('Error in BaseLevelScene createBaseElements:', error)
      throw error // 重新抛出错误，让调用者处理
    }
  }

  setupBaseCollisions() {
    // 玩家与地面碰撞
    if (this.player && this.groundLayer) {
      this.physics.add.collider(this.player, this.groundLayer)
    }
    
    // 敌人与地面碰撞
    if (this.enemies && this.groundLayer) {
      this.physics.add.collider(this.enemies, this.groundLayer)
    }

    // 召唤兽与地面碰撞
    if (this.summons && this.groundLayer) {
      this.physics.add.collider(this.summons, this.groundLayer)
    }

    // 玩家与敌人碰撞后受伤
    if (this.player && this.enemies) {
      this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
        if (player.isInvulnerable || player.isHurting || player.isDead || enemy.isDead) return
        
        // 击退效果
        const knockbackForce = player.x < enemy.x ? -200 : 200
        player.body.setVelocityX(knockbackForce)
        
        player.takeDamage(20)
      })
    }
  }

  setupInputs() {
    // 创建WASD键位输入
    this.keys = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      J: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      K: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K),
      L: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L),
      U: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.U)
    }
    
    // 创建方向键输入
    this.cursors = this.input.keyboard.createCursorKeys()
    
    // 添加ESC键用于暂停游戏
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
  }

  // 设置攻击碰撞检测
  setupMeleeCollision() {
    // 确保玩家和敌人都已创建
    if (!this.player || !this.enemies || !this.player.meleeTrigger) {
      console.warn('Player or enemies or meleeTrigger not ready for collision setup')
      return
    }

    // 设置玩家攻击触发器与敌人的碰撞检测
    this.physics.add.overlap(
      this.player.meleeTrigger,
      this.enemies,
      (trigger, enemy) => {
        // 检查玩家的攻击状态（根据角色类型）
        let isAttacking = this.player.isPunching || this.player.isKicking
        
        // 根据角色类型添加特殊技能状态检查
        const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
        if (selectedCharacter === 'NarutoPlayer') {
          isAttacking = isAttacking || this.player.isRasengan || this.player.isSummoning
        } else {
          isAttacking = isAttacking || this.player.isChidori || this.player.isSharingan
        }
        
        if (isAttacking && !this.player.currentMeleeTargets.has(enemy)) {
          // 死亡或受伤状态下不响应
          if (enemy.isHurting || enemy.isDead) return
          // 将敌人添加到已攻击列表
          this.player.currentMeleeTargets.add(enemy)
          
          // 击退效果
          const knockbackForce = enemy.x < this.player.x ? -300 : 300
          enemy.body.setVelocityX(knockbackForce)
          
          // 根据攻击类型造成不同伤害
          let damage = 20
          if (this.player.isPunching) damage = 20
          else if (this.player.isKicking) damage = 25
          
          // 根据角色类型设置技能伤害
          if (selectedCharacter === 'NarutoPlayer') {
            if (this.player.isRasengan) damage = 80 // 螺旋丸伤害
            else if (this.player.isSummoning) damage = 60 // 通灵术伤害
          } else {
            if (this.player.isChidori) damage = 50 // 千鸟伤害
            else if (this.player.isSharingan) damage = 9999 // 写轮眼直接秒杀
          }
          
          // 最后调用takeDamage
          enemy.takeDamage(damage)
        }
      }
    )

    // 为每个敌人单独设置攻击碰撞检测
    this.enemies.children.entries.forEach(enemy => {
      if (enemy.meleeTrigger) {
        this.physics.add.overlap(
          enemy.meleeTrigger,
          this.player,
          (trigger, player) => {
            if (enemy.isAttacking && !enemy.currentMeleeTargets.has(player)) {
              // 死亡或受伤状态下不响应
              if (player.isHurting || player.isDead || player.isInvulnerable) return
              // 将玩家添加到已攻击列表
              enemy.currentMeleeTargets.add(player)
              
              // 击退效果
              const knockbackForce = player.x < enemy.x ? -200 : 200
              player.body.setVelocityX(knockbackForce)
              
              // 最后调用takeDamage
              player.takeDamage(15)
            }
          }
        )
      }
    })

    // 召唤兽攻击敌人的碰撞检测
    this.setupSummonCollisions()
  }

  // 设置召唤兽碰撞检测
  setupSummonCollisions() {
    // 这个方法会在召唤兽被创建时动态调用
    if (!this.summons) return

    this.summons.children.entries.forEach(summon => {
      if (summon.meleeTrigger) {
        // 召唤兽攻击敌人
        this.physics.add.overlap(
          summon.meleeTrigger,
          this.enemies,
          (trigger, enemy) => {
            if (summon.isAttacking && !summon.currentMeleeTargets.has(enemy)) {
              if (enemy.isHurting || enemy.isDead) return
              summon.currentMeleeTargets.add(enemy)
              
              // 击退效果
              const knockbackForce = enemy.x < summon.x ? -250 : 250
              enemy.body.setVelocityX(knockbackForce)
              
              // 召唤兽造成伤害
              enemy.takeDamage(40)
            }
          }
        )

        // 敌人攻击召唤兽
        this.enemies.children.entries.forEach(enemy => {
          if (enemy.meleeTrigger) {
            this.physics.add.overlap(
              enemy.meleeTrigger,
              summon,
              (trigger, targetSummon) => {
                if (enemy.isAttacking && !enemy.currentMeleeTargets.has(targetSummon)) {
                  if (targetSummon.isHurting || targetSummon.isDead) return
                  enemy.currentMeleeTargets.add(targetSummon)
                  
                  // 召唤兽受到伤害
                  targetSummon.takeDamage(25)
                }
              }
            )
          }
        })
      }
    })
  }



  // 通用的update方法
  baseUpdate() {
    // 检查ESC键暂停游戏
    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.pauseGame()
      return
    }
    
    // 检查玩家是否已创建
    if (!this.player) {
      console.warn('Player not created yet, skipping baseUpdate')
      return
    }

    // 更新玩家 - 传入正确的按键参数，同时支持WASD和方向键
    try {
      this.player.update(
        {
          left: this.keys.A.isDown || this.cursors.left.isDown,
          right: this.keys.D.isDown || this.cursors.right.isDown,
          up: this.keys.W.isDown || this.cursors.up.isDown,
          down: this.keys.S.isDown || this.cursors.down.isDown
        },
        this.keys.J,
        this.keys.K,
        this.keys.L,
        this.keys.U
      )
    } catch (error) {
      console.error('Error updating player:', error)
    }

    // 更新敌人
    this.enemies.children.entries.forEach(enemy => {
      if (enemy.active) {
        try {
          enemy.update()
        } catch (error) {
          console.error('Error updating enemy:', error)
        }
      }
    })

    // 更新召唤兽
    this.summons.children.entries.forEach(summon => {
      if (summon.active) {
        try {
          summon.update()
        } catch (error) {
          console.error('Error updating summon:', error)
        }
      }
    })

    // 检查敌人是否全部被消灭
    this.checkEnemiesDefeated()
  }

  // 暂停游戏
  pauseGame() {
    // 播放点击音效
    if (this.sound.get("ui_click_sound")) {
      this.sound.play("ui_click_sound", { volume: 0.3 })
    }
    
    // 暂停当前场景
    this.scene.pause()
    
    // 启动暂停UI场景
    this.scene.launch("PauseUIScene", { 
      currentLevelKey: this.scene.key 
    })
  }

  // 检查敌人是否全部被消灭（通用方法）
  checkEnemiesDefeated() {
    const currentEnemyCount = this.enemies.children.entries.filter(enemy => enemy.active).length
    
    // 如果所有敌人都被消灭，启动相应的UI场景
    if (currentEnemyCount === 0 && !this.gameCompleted) {
      this.gameCompleted = true

      if (this.isLastLevel()) {
        console.log("Game completed!")
        this.scene.launch("GameCompleteUIScene", { 
          currentLevelKey: this.scene.key
        })
      } else {
        this.scene.launch("VictoryUIScene", { 
          currentLevelKey: this.scene.key
        })
      }
    }
  }

  // 设置地图尺寸的方法 - 子类需要重写
  setupMapSize() {
    throw new Error("setupMapSize method must be implemented by subclass")
  }

  // 子类需要重写的方法
  createPlayer() {
    // 获取选中的角色类型
    const selectedCharacter = this.registry.get('selectedCharacter') || 'KakashiPlayer'
    
    // 根据角色类型创建不同的玩家 - 子类需要重写此方法来设置具体位置
    throw new Error("createPlayer method must be implemented by subclass")
  }

  // 新增：根据角色类型创建玩家实例的通用方法
  async createPlayerByType(playerClass, x, y) {
    console.log(`Creating player of type: ${playerClass} at position (${x}, ${y})`)
    try {
      switch(playerClass) {
        case 'SasukePlayer':
          console.log('Importing SasukePlayer...')
          const { SasukePlayer } = await import('./SasukePlayer.js')
          console.log('SasukePlayer imported, creating instance...')
          return new SasukePlayer(this, x, y)
        case 'NarutoPlayer':
          console.log('Importing NarutoPlayer...')
          const { NarutoPlayer } = await import('./NarutoPlayer.js')
          console.log('NarutoPlayer imported, creating instance...')
          return new NarutoPlayer(this, x, y)
        case 'KakashiPlayer':
        default:
          console.log('Importing KakashiPlayer (default)...')
          const { KakashiPlayer } = await import('./KakashiPlayer.js')
          console.log('KakashiPlayer imported, creating instance...')
          return new KakashiPlayer(this, x, y)
      }
    } catch (error) {
      console.error('Error in createPlayerByType:', error)
      throw error
    }
  }

  createEnemies() {
    throw new Error("createEnemies method must be implemented by subclass")
  }

  createBackground() {
    throw new Error("createBackground method must be implemented by subclass")
  }

  createTileMap() {
    throw new Error("createTileMap method must be implemented by subclass")
  }

  createDecorations() {
    throw new Error("createDecorations method must be implemented by subclass")
  }

  // 显示伤害数字
  showDamageNumber(x, y, damage) {
    // 确定伤害数字的颜色和大小
    let color = '#ffffff'
    let fontSize = 24
    
    if (damage >= 100) {
      color = '#ff0000' // 红色 - 超高伤害
      fontSize = 32
    } else if (damage >= 50) {
      color = '#ff6600' // 橙色 - 高伤害
      fontSize = 28
    } else if (damage >= 30) {
      color = '#ffff00' // 黄色 - 中等伤害
      fontSize = 26
    }

    // 创建伤害文字
    const damageText = this.add.text(x, y, damage.toString(), {
      fontFamily: 'RetroPixel, monospace',
      fontSize: fontSize + 'px',
      fill: color,
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5)

    // 伤害数字动画
    this.tweens.add({
      targets: damageText,
      y: y - 60,
      alpha: 0,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
        damageText.destroy()
      }
    })
  }

  // 创建蛤蟆召唤兽
  createToadSummon(x, y, facingDirection, summoner) {
    const toad = new ToadSummon(this, x, y)
    
    // 设置蛤蟆的朝向
    toad.facingDirection = facingDirection
    toad.setFlipX(toad.facingDirection === "left")
    
    // 设置蛤蟆的召唤者（用于确定活动范围）
    toad.setSummoner(summoner)
    
    // 将蛤蟆添加到召唤物组
    this.summons.add(toad)
    
    // 设置蛤蟆与敌人的碰撞检测
    if (this.enemies) {
      this.physics.add.overlap(
        toad.meleeTrigger,
        this.enemies,
        (trigger, enemy) => {
          if (toad.isAttacking && !toad.currentMeleeTargets.has(enemy)) {
            if (enemy.isHurting || enemy.isDead) return
            toad.currentMeleeTargets.add(enemy)
            
            // 击退效果
            const knockbackForce = 150
            const direction = enemy.x > toad.x ? 1 : -1
            enemy.body.setVelocityX(direction * knockbackForce)
            
            enemy.takeDamage(35)
          }
        }
      )
    }
    
    return toad
  }
}