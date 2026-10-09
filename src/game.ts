import Phaser from 'phaser';
import { DEFENSES, DefenseType, WAVES, MobType, MobSpec, WaveData } from './gameData';
import { useGameStore } from './gameStore';


const BOTTOM_PANEL_HEIGHT = 120;
let GAME_WIDTH = window.innerWidth;
let GAME_HEIGHT = window.innerHeight;


class WalledInScene extends Phaser.Scene {
  private lastWaveState: string | null = null;
  base!: Phaser.GameObjects.Arc;
  baseHealthBar!: Phaser.GameObjects.Graphics;
  mobs: { sprite: Phaser.GameObjects.Arc, hp: number, speed: number, target: Phaser.Math.Vector2, type: MobType }[] = [];
  towers: { sprite: Phaser.GameObjects.Arc, type: DefenseType, range: number }[] = [];
  walls: Phaser.GameObjects.Line[] = [];
  draggingWall: Phaser.GameObjects.Line | null = null;
  isPlacing = false;
  placingType: DefenseType = 'wall';
  // Wave/mob spawn state
  waveData: WaveData | null = null;
  mobSpawnQueue: { type: MobType; interval: number; timer: number }[] = [];
  basePos!: Phaser.Math.Vector2;

  constructor() {
    super('WalledInScene');
  }
  // Wall build cost logic
  wallDragStart: { x: number, y: number } | null = null;
  wallDragEnd: { x: number, y: number } | null = null;
  wallCostTooltip: Phaser.GameObjects.Text | null = null;

  // Wall cost: $1 per 96px (approx. 1 inch at 96dpi)
  getWallCost(start: { x: number, y: number }, end: { x: number, y: number }) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const units = length / 96; // 96px per $1
    return Math.ceil(units);
  }

  // Limit wall endpoint so cost does not exceed available cash
  getLimitedWallEnd(start: { x: number, y: number }, desiredEnd: { x: number, y: number }, maxCost: number) {
    const dx = desiredEnd.x - start.x;
    const dy = desiredEnd.y - start.y;
    const maxLength = maxCost * 96; // 96px per $1
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length <= maxLength) return desiredEnd;
    const ratio = maxLength / length;
    return {
      x: start.x + dx * ratio,
      y: start.y + dy * ratio,
    };
  }

  showWallCostTooltip(scene: Phaser.Scene, x: number, y: number, cost: number) {
    if (!this.wallCostTooltip) {
      this.wallCostTooltip = scene.add.text(x, y - 32, '', {
        font: 'bold 22px Inter',
        fill: '#fff',
        backgroundColor: '#23272ecc',
        padding: { x: 12, y: 6 },
        borderRadius: 10,
      }).setDepth(1000);
    }
    this.wallCostTooltip.setText(`Wall Cost: $${cost}`);
    this.wallCostTooltip.setPosition(x, y - 32);
    this.wallCostTooltip.setVisible(true);
  }

  hideWallCostTooltip() {
    if (this.wallCostTooltip) this.wallCostTooltip.setVisible(false);
  }

  preload() { }

  create() {
    this.scale.resize(window.innerWidth, window.innerHeight);
    GAME_WIDTH = window.innerWidth;
    GAME_HEIGHT = window.innerHeight;
    this.cameras.main.setBackgroundColor('#181a20');
    // Center base
    this.basePos = new Phaser.Math.Vector2(GAME_WIDTH / 2, (GAME_HEIGHT - BOTTOM_PANEL_HEIGHT) / 2);
    this.base = this.add.circle(this.basePos.x, this.basePos.y, 32, 0xfff9c0).setDepth(1);
    // Base health bar
    this.baseHealthBar = this.add.graphics();
    this.drawBaseHealthBar();
    // Input for placing defenses
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    // Subscribe to waveState changes
    this.lastWaveState = useGameStore.getState().waveState;
    useGameStore.subscribe(({ waveState }) => {
      if (waveState === 'in-progress' && this.lastWaveState !== 'in-progress') {
        this.startWave();
      }
      this.lastWaveState = waveState;
    });
    // Update loop
    this.events.on('update', this.updateGame, this);
    window.addEventListener('resize', () => {
      this.scale.resize(window.innerWidth, window.innerHeight);
      GAME_WIDTH = window.innerWidth;
      GAME_HEIGHT = window.innerHeight;
      this.basePos = new Phaser.Math.Vector2(GAME_WIDTH / 2, (GAME_HEIGHT - BOTTOM_PANEL_HEIGHT) / 2);
      this.base.setPosition(this.basePos.x, this.basePos.y);
      this.drawBaseHealthBar();
    });
  }

  handlePointerDown(pointer: Phaser.Input.Pointer) {
    const { x, y } = pointer;
    const points = useGameStore.getState().points;
    const cash = useGameStore.getState().cash;
    const selectedType = useGameStore.getState().selectedType;
    // Only allow placement if selectedType is set and click is in play area
    if (selectedType && y < GAME_HEIGHT - BOTTOM_PANEL_HEIGHT) {
      const def = DEFENSES.find(d => d.type === selectedType);
      if (!def) return;
      // Only check unlockPoints and cashCost
      if (points >= def.unlockPoints && cash >= def.cashCost) {
        this.isPlacing = true;
        this.placingType = selectedType;
        if (selectedType === 'wall') {
          this.draggingWall = this.add.line(0, 0, x, y, x, y, 0x6ee7b7, 1).setLineWidth(12);
          this.wallDragStart = { x: Math.floor(pointer.worldX), y: Math.floor(pointer.worldY) };
          this.wallDragEnd = null;
          this.hideWallCostTooltip();
        } else {
          this.placeTower(x, y, selectedType);
          this.isPlacing = false;
          useGameStore.getState().setSelectedType(null);
        }
      }
    }
  }

  handlePointerMove(pointer: Phaser.Input.Pointer) {
    if (this.wallDragStart && useGameStore.getState().selectedType === 'wall') {
      const cash = useGameStore.getState().cash;
      const desiredEnd = { x: Math.floor(pointer.worldX), y: Math.floor(pointer.worldY) };
      // Limit wall length by available cash
      const limitedEnd = this.getLimitedWallEnd(this.wallDragStart, desiredEnd, cash);
      this.wallDragEnd = limitedEnd;
      const cost = this.getWallCost(this.wallDragStart, limitedEnd);
      if (this.draggingWall) {
        this.draggingWall.setTo(this.draggingWall.geom.x1, this.draggingWall.geom.y1, limitedEnd.x, limitedEnd.y);
      }
      this.showWallCostTooltip(this, limitedEnd.x, limitedEnd.y, cost);
    }
  }

  handlePointerUp(pointer: Phaser.Input.Pointer) {
    if (this.draggingWall && this.wallDragStart && this.wallDragEnd) {
      const x1 = this.draggingWall.geom.x1;
      const y1 = this.draggingWall.geom.y1;
      const x2 = this.wallDragEnd.x;
      const y2 = this.wallDragEnd.y;
      const def = DEFENSES.find(d => d.type === 'wall')!;
      const points = useGameStore.getState().points;
      const cash = useGameStore.getState().cash;
      const cost = this.getWallCost({ x: x1, y: y1 }, { x: x2, y: y2 });
      if (points >= def.unlockPoints && cash >= cost && Phaser.Math.Distance.Between(x1, y1, x2, y2) > 8) {
        this.draggingWall.setTo(x1, y1, x2, y2);
        useGameStore.getState().setCash(cash - cost);
        this.walls.push(this.draggingWall);
      } else {
        this.draggingWall.destroy();
      }
      this.draggingWall = null;
      this.isPlacing = false;
      useGameStore.getState().setSelectedType(null);
      this.hideWallCostTooltip();
      this.wallDragStart = null;
      this.wallDragEnd = null;
    }
  }



  placeTower(x: number, y: number, type: DefenseType) {
    const def = DEFENSES.find(d => d.type === type)!;
    const points = useGameStore.getState().points;
    const cash = useGameStore.getState().cash;
    if (points >= def.unlockPoints && cash >= def.cashCost) {
      let color = 0x60a5fa;
      if (type === 'sniper-tower') color = 0xf472b6;
      if (type === 'slow-tower') color = 0xa3e635;
      if (type === 'aoe-tower') color = 0xfbbf24;
      const tower = this.add.circle(x, y, 18, color).setDepth(1);
      // Draw range
      const range = def.type === 'basic-tower' ? 120 : def.type === 'sniper-tower' ? 220 : def.type === 'slow-tower' ? 100 : def.type === 'aoe-tower' ? 90 : 0;
      this.add.circle(x, y, range, 0x60a5fa, 0.08).setDepth(0);
      this.towers.push({ sprite: tower, type, range });
      useGameStore.getState().setCash(cash - def.cashCost);
    }
  }



  startWave() {
    // Clamp wave to available data
    const wave = useGameStore.getState().wave;
    const waveIdx = Math.min(wave - 1, WAVES.length - 1);
    this.waveData = WAVES[waveIdx];
    this.mobSpawnQueue = [];
    if (this.waveData) {
      for (const mobSpec of this.waveData.mobs) {
        for (let i = 0; i < mobSpec.count; i++) {
          this.mobSpawnQueue.push({ type: mobSpec.type, interval: mobSpec.interval, timer: i * mobSpec.interval });
        }
      }
      // Sort by timer so earliest spawns first
      this.mobSpawnQueue.sort((a, b) => a.timer - b.timer);
    }
  }

  spawnMob(type: MobType) {
    // Spawn at random edge
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = 0; y = Math.random() * (GAME_HEIGHT - BOTTOM_PANEL_HEIGHT); }
    else if (edge === 1) { x = GAME_WIDTH; y = Math.random() * (GAME_HEIGHT - BOTTOM_PANEL_HEIGHT); }
    else if (edge === 2) { x = Math.random() * GAME_WIDTH; y = 0; }
    else { x = Math.random() * GAME_WIDTH; y = GAME_HEIGHT - BOTTOM_PANEL_HEIGHT; }
    // Mob properties by type
    const wave = useGameStore.getState().wave;
    let color = 0xf87171, hp = 10 + wave * 2, speed = 1.2, radius = 14;
    if (type === 'fast') { color = 0x60a5fa; hp = 7 + wave; speed = 2.1; radius = 12; }
    if (type === 'tank') { color = 0xa3e635; hp = 30 + wave * 4; speed = 0.7; radius = 18; }
    const mob = this.add.circle(x, y, radius, color).setDepth(2);
    this.mobs.push({ sprite: mob, hp, speed, target: this.basePos.clone(), type });
  }

  updateGame() {
    // Mob spawning using wave data
    if (this.mobSpawnQueue && this.mobSpawnQueue.length > 0) {
      // Decrement timers
      for (const mob of this.mobSpawnQueue) {
        mob.timer -= 1 / 60;
      }
      // Spawn mobs whose timer <= 0
      while (this.mobSpawnQueue.length > 0 && this.mobSpawnQueue[0].timer <= 0) {
        const mobToSpawn = this.mobSpawnQueue.shift();
        if (mobToSpawn) this.spawnMob(mobToSpawn.type);
      }
    }
    // Move mobs and check for base collision
    let baseHealth = useGameStore.getState().baseHealth;
    let baseMaxHealth = 100;
    let baseHealthChanged = false;
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const mob = this.mobs[i];
      const dx = this.basePos.x - mob.sprite.x;
      const dy = this.basePos.y - mob.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1) {
        mob.sprite.x += (dx / dist) * mob.speed;
        mob.sprite.y += (dy / dist) * mob.speed;
      }
      // If mob reaches base
      if (dist < 32) {
        mob.sprite.destroy();
        this.mobs.splice(i, 1);
        baseHealth -= 10;
        baseHealthChanged = true;
        if (baseHealth < 0) baseHealth = 0;
      }
    }
    if (baseHealthChanged) {
      useGameStore.getState().setBaseHealth(baseHealth);
      this.drawBaseHealthBar();
      if (baseHealth <= 0) {
        useGameStore.getState().setWaveState && useGameStore.getState().setWaveState('gameover');
        this.showGameOver();
      }
    }
    this.drawBaseHealthBar();

    // End wave if all mobs are dead and no more to spawn
    const waveState = useGameStore.getState().waveState;
    if (waveState === 'in-progress' && this.mobs.length === 0 && (!this.mobSpawnQueue || this.mobSpawnQueue.length === 0)) {
      useGameStore.getState().setWaveState('complete');
    }
  }

  drawBaseHealthBar() {
    // Draw a health bar above the base
    if (!this.baseHealthBar) return;
    const baseHealth = useGameStore.getState().baseHealth;
    const baseMaxHealth = 100;
    const barWidth = 80;
    const barHeight = 12;
    const x = this.basePos.x - barWidth / 2;
    const y = this.basePos.y - 48;
    this.baseHealthBar.clear();
    // Background
    this.baseHealthBar.fillStyle(0x23272e, 1);
    this.baseHealthBar.fillRect(x, y, barWidth, barHeight);
    // Health
    const healthRatio = Math.max(0, baseHealth) / baseMaxHealth;
    let color = 0x4ade80;
    if (healthRatio < 0.5) color = 0xfbbf24;
    if (healthRatio < 0.25) color = 0xf87171;
    this.baseHealthBar.fillStyle(color, 1);
    this.baseHealthBar.fillRect(x, y, barWidth * healthRatio, barHeight);
    // Border
    this.baseHealthBar.lineStyle(2, 0x181a20, 1);
    this.baseHealthBar.strokeRect(x, y, barWidth, barHeight);
  }

  showGameOver() {
    // showGameOver removed: UI handled by React
  }
}

export const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#181a20',
  scene: WalledInScene,
};
