import Phaser from 'phaser'
import { createTrigger } from './utils.js'
import { soundNinjaConfig } from './gameConfig.json'

export class SoundNinja extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "sound_ninja_idle_frame1")

    // 添加到场景和物理系统
    scene.add.existing(this)
    scene.physics.add.existing(this)

    // 角色属性
    this.scene = scene
    this.facingDirection = "left" // 默认朝左
    this.walkSpeed = soundNinjaConfig.walkSpeed.value
    
    // 巡逻属性
    this.patrolStartX = x
    this.patrolDistance = soundNinjaConfig.patrolDistance.value
    this.patrolLeftBound = this.patrolStartX - this.patrolDistance / 2
    this.patrolRightBound = this.patrolStartX + this.patrolDistance / 2

    // AI状态
    this.aiState = "patrol" // patrol, chase, attack
    this.detectionRange = soundNinjaConfig.detectionRange.value
    this.lastAttackTime = 0
    this.attackCooldown = soundNinjaConfig.attackCooldown.value

    // 状态标志
    this.isDead = false
    this.isAttacking = false
    this.isHurting = false
    
    // 攻击目标记录系统
    this.currentMeleeTargets = new Set()
    
    // 方向切换防抖
    this.lastDirectionChangeTime = 0
    this.directionChangeDelay = 500 // 500ms防抖时间

    // 血量系统
    this.maxHealth = soundNinjaConfig.maxHealth.value
    this.health = this.maxHealth

    // 设置物理属性（side-scrolling需要重力）
    this.body.setGravityY(1200)

    // 根据 idle 动画设置碰撞盒子
    this.collisionBoxWidth = 290 * 0.9
    this.collisionBoxHeight = 560 * 0.9
    this.body.setSize(this.collisionBoxWidth, this.collisionBoxHeight)

    // 设置角色缩放
    const standardHeight = 2 * 64
    this.characterScale = standardHeight / 560
    this.setScale(this.characterScale)

    // 设置初始 origin
    this.setOrigin(0.5, 1.0)

    // 创建动画
    this.createAnimations()

    // 播放idle动画
    this.play("sound_ninja_idle_anim")
    this.resetOriginAndOffset()

    // 创建攻击触发器
    this.createMeleeTrigger()

    // 初始化音效
    this.initializeSounds()
  }

  // 初始化所有音效
  initializeSounds() {
    this.attackSound = this.scene.sound.add("ninja_slash_sound", { volume: 0.3 })
    this.hurtSound = this.scene.sound.add("ninja_hurt_sound", { volume: 0.3 })
    this.dieSound = this.scene.sound.add("ninja_die_sound", { volume: 0.3 })
  }

  createAnimations() {
    const anims = this.scene.anims

    // Idle 动画
    if (!anims.exists("sound_ninja_idle_anim")) {
      anims.create({
        key: "sound_ninja_idle_anim",
        frames: [
          {
            key: "sound_ninja_idle_frame1",
            duration: 800,
          },
          {
            key: "sound_ninja_idle_frame2",
            duration: 800,
          },
        ],
        repeat: -1,
      })
    }

    // Walk 动画
    if (!anims.exists("sound_ninja_walk_anim")) {
      anims.create({
        key: "sound_ninja_walk_anim",
        frames: [
          {
            key: "sound_ninja_walk_frame1",
            duration: 300,
          },
          {
            key: "sound_ninja_walk_frame2",
            duration: 300,
          },
          {
            key: "sound_ninja_walk_frame3",
            duration: 300,
          },
          {
            key: "sound_ninja_walk_frame4",
            duration: 300,
          },
        ],
        repeat: -1,
      })
    }

    // Attack 动画
    if (!anims.exists("sound_ninja_attack_anim")) {
      anims.create({
        key: "sound_ninja_attack_anim",
        frames: [
          {
            key: "sound_ninja_attack_frame1",
            duration: 50,
          },
          {
            key: "sound_ninja_attack_frame2",
            duration: 100,
          },
        ],
        repeat: 0,
      })
    }

    // Die 动画
    if (!anims.exists("sound_ninja_die_anim")) {
      anims.create({
        key: "sound_ninja_die_anim",
        frames: [
          {
            key: "sound_ninja_die_frame1",
            duration: 500,
          },
          {
            key: "sound_ninja_die_frame2",
            duration: 1000,
          },
        ],
        repeat: 0,
      })
    }
  }

  update() {
    if (!this.body || !this.active || this.isDead || this.isAttacking || this.isHurting) {
      // 更新攻击触发器位置（即使在攻击状态也需要更新）
      this.updateMeleeTrigger()
      return
    }

    // 处理死亡状态
    if (!this.isDead) {
      this.handleDying()
    }

    // AI逻辑
    if (!this.isDead && !this.isAttacking && !this.isHurting) {
      this.handleAI()
    }

    // 更新攻击触发器
    this.updateMeleeTrigger()
  }

  handleDying() {
    if (this.health <= 0 && !this.isDead) {
      this.health = 0
      this.isDead = true
      this.body.setVelocityX(0)
      this.play("sound_ninja_die_anim", true)
      this.resetOriginAndOffset()
      this.dieSound.play()
      
      // 设置为不活跃，但保持在场景中用于清理检查
      this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, (animation, frame) => {
        if (animation.key === "sound_ninja_die_anim") {
          this.setActive(false)
        }
      })
    } else if(this.y > this.scene.mapHeight + 100 && !this.isDead) {
      // 敌人掉出世界下边缘则视为死亡
      this.health = 0
      this.isDead = true
      this.setActive(false) // 直接设为不活跃
    }
  }

  handleAI() {
    const player = this.scene.player
    if (!player || player.isDead) return

    const distanceToPlayer = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y)

    // 状态机逻辑
    switch (this.aiState) {
      case "patrol":
        this.handlePatrol()
        // 检测玩家
        if (distanceToPlayer <= this.detectionRange) {
          this.aiState = "chase"
        }
        break
        
      case "chase":
        this.handleChase(player)
        // 检测攻击距离
        if (distanceToPlayer <= 80 && this.canAttack()) {
          this.aiState = "attack"
        }
        // 检测是否丢失目标
        else if (distanceToPlayer > this.detectionRange * 1.5) {
          this.aiState = "patrol"
        }
        break
        
      case "attack":
        this.handleAttack()
        break
    }

    // 更新朝向
    this.setFlipX(this.facingDirection === "left")
  }

  // 防抖方向切换方法
  changeFacingDirection(newDirection) {
    const currentTime = this.scene.time.now
    if (this.facingDirection !== newDirection && 
        currentTime - this.lastDirectionChangeTime > this.directionChangeDelay) {
      this.facingDirection = newDirection
      this.lastDirectionChangeTime = currentTime
    }
  }

  handlePatrol() {
    // 巡逻逻辑 - 使用防抖方向切换
    if (this.facingDirection === "left" && this.x <= this.patrolLeftBound) {
      this.changeFacingDirection("right")
    } else if (this.facingDirection === "right" && this.x >= this.patrolRightBound) {
      this.changeFacingDirection("left")
    }

    // 移动
    const velocity = this.facingDirection === "left" ? -this.walkSpeed * 0.5 : this.walkSpeed * 0.5
    this.body.setVelocityX(velocity)

    // 播放行走动画
    this.play("sound_ninja_walk_anim", true)
    this.resetOriginAndOffset()
  }

  handleChase(player) {
    // 追逐玩家 - 使用防抖方向切换
    const targetDirection = player.x < this.x ? "left" : "right"
    this.changeFacingDirection(targetDirection)
    
    const velocityX = this.facingDirection === "left" ? -this.walkSpeed : this.walkSpeed
    this.body.setVelocityX(velocityX)

    // 播放行走动画
    this.play("sound_ninja_walk_anim", true)
    this.resetOriginAndOffset()
  }

  handleAttack() {
    if (!this.canAttack()) {
      this.aiState = "chase"
      return
    }

    // 清空攻击目标记录，开始新的攻击
    this.currentMeleeTargets.clear()
    this.updateMeleeTrigger()
    this.isAttacking = true
    this.body.setVelocityX(0) // 攻击时停止移动

    this.play("sound_ninja_attack_anim", true)
    this.resetOriginAndOffset()
    this.attackSound.play()
    
    this.lastAttackTime = this.scene.time.now

    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, (animation, frame) => {
      if (animation.key === "sound_ninja_attack_anim") {
        this.isAttacking = false
        this.aiState = "chase"
        // 攻击结束时清空目标记录
        this.currentMeleeTargets.clear()
      }
    })
  }

  canAttack() {
    return this.scene.time.now - this.lastAttackTime >= this.attackCooldown
  }

  resetOriginAndOffset() {
    // 根据不同动画返回对应的原点数据
    let baseOriginX = 0.5;
    let baseOriginY = 1.0;
    const currentAnim = this.anims.currentAnim;
    if (currentAnim) {
      switch(currentAnim.key) {
        case "sound_ninja_idle_anim":
          baseOriginX = 0.5;
          baseOriginY = 1.0;
          break;
        case "sound_ninja_walk_anim":
          baseOriginX = 0.556;
          baseOriginY = 1.0;
          break;
        case "sound_ninja_attack_anim":
          baseOriginX = 0.272;
          baseOriginY = 1.0;
          break;
        case "sound_ninja_die_anim":
          baseOriginX = 0.363;
          baseOriginY = 1.0;
          break;
        default:
          baseOriginX = 0.5;
          baseOriginY = 1.0;
          break;
      }
    }

    let animOriginX = this.facingDirection === "left" ? (1 - baseOriginX) : baseOriginX;
    let animOriginY = baseOriginY;
    
    // 设置原点
    this.setOrigin(animOriginX, animOriginY);
    
    // 计算偏移量，使碰撞盒子的 bottomCenter 与动画素材帧的 origin 对齐
    this.body.setOffset(
      this.width * animOriginX - this.collisionBoxWidth / 2, 
      this.height * animOriginY - this.collisionBoxHeight
    );
  }

  takeDamage(damage) {
    if (this.isDead) return
    
    this.health -= damage
    this.isHurting = true
    this.hurtSound.play()

    // 显示掉血数值特效
    this.showDamageNumber(damage)

    // 切换到追逐状态（被攻击后会主动追击玩家）
    this.aiState = "chase"

    // 受伤僵直
    this.scene.time.delayedCall(100, () => {
      this.isHurting = false
    })

    // 受伤时短暂闪烁
    let blinkCount = 0
    const blinkInterval = this.scene.time.addEvent({
      delay: 50,
      repeat: 5,
      callback: () => {
        this.alpha = this.alpha === 1 ? 0.5 : 1
        blinkCount++
        if (blinkCount >= 6) {
          this.alpha = 1
        }
      }
    })
  }

  // 创建攻击触发器
  createMeleeTrigger() {
    this.meleeTrigger = createTrigger(this.scene, 0, 0, 120, 100)
  }

  // 更新攻击触发器
  updateMeleeTrigger() {
    let triggerX = 0
    let triggerY = 0
    let triggerWidth = 120
    let triggerHeight = 100

    const enemyCenterX = this.x
    const enemyCenterY = this.y - this.body.height / 2

    switch(this.facingDirection) {
      case "right":
        triggerX = enemyCenterX + triggerWidth / 2
        triggerY = enemyCenterY
        break;
      case "left":
        triggerX = enemyCenterX - triggerWidth / 2
        triggerY = enemyCenterY
        break;
    }
    
    this.meleeTrigger.setPosition(triggerX, triggerY)
    this.meleeTrigger.body.setSize(triggerWidth, triggerHeight)
  }

  // 显示掉血数值特效
  showDamageNumber(damage) {
    // 计算显示位置（角色右上角）
    const offsetX = 40 + Math.random() * 20 // 右上角位置，加上随机偏移
    const offsetY = -60 - Math.random() * 20 // 上方位置，加上随机偏移
    
    // 根据伤害值选择颜色和字体大小
    let color = '#ffffff'
    let fontSize = '24px'
    
    if (damage >= 50) {
      color = '#ff0000' // 红色，高伤害
      fontSize = '32px'
    } else if (damage >= 30) {
      color = '#ffaa00' // 橙色，中伤害
      fontSize = '28px'
    } else {
      color = '#ffff00' // 黄色，低伤害
      fontSize = '24px'
    }
    
    // 创建伤害数字文本
    const damageText = this.scene.add.text(
      this.x + offsetX,
      this.y + offsetY,
      `-${damage}`,
      {
        fontFamily: 'RetroPixel, monospace',
        fontSize: fontSize,
        fill: color,
        stroke: '#000000',
        strokeThickness: 3,
        shadow: {
          offsetX: 2,
          offsetY: 2,
          color: '#000000',
          blur: 3,
          fill: true
        }
      }
    ).setOrigin(0.5, 0.5)
    
    // 添加弹跳和渐隐动画
    this.scene.tweens.add({
      targets: damageText,
      y: damageText.y - 80, // 向上飞
      x: damageText.x + (Math.random() - 0.5) * 40, // 轻微左右飘动
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0,
      duration: 1200,
      ease: 'Power2.easeOut',
      onComplete: () => {
        damageText.destroy()
      }
    })
    
    // 额外的弹跳效果
    this.scene.tweens.add({
      targets: damageText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 100,
      yoyo: true,
      ease: 'Back.easeOut'
    })
  }
}