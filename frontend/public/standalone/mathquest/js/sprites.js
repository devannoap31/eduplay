'use strict';
// sprites.js — SpriteAnimator & Character class

class SpriteAnimator {
  constructor(frameCount, fps, loop, frameWidth = GameData.FRAME_SIZE, frameHeight = GameData.FRAME_SIZE) {
    this.frameCount = frameCount;
    this.fps = fps;
    this.loop = loop;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.image = null;
    this.loaded = false;
    this.currentFrame = 0;
    this.elapsed = 0;
    this.finished = false;
    this.onFinish = null;
  }

  load(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => { this.image = img; this.loaded = true; resolve(); };
      img.onerror = () => { console.warn('Sprite load fail:', src); this.loaded = false; resolve(); };
      img.src = src;
    });
  }

  reset() {
    this.currentFrame = 0;
    this.elapsed = 0;
    this.finished = false;
    this.onFinish = null;
  }

  update(dt) {
    if (this.finished) return;
    this.elapsed += dt;
    const frameDur = 1000 / this.fps;
    while (this.elapsed >= frameDur) {
      this.elapsed -= frameDur;
      this.currentFrame++;
      if (this.currentFrame >= this.frameCount) {
        if (this.loop) {
          this.currentFrame = 0;
        } else {
          this.currentFrame = this.frameCount - 1;
          this.finished = true;
          if (this.onFinish) this.onFinish();
          return;
        }
      }
    }
  }

  draw(ctx, x, y, scale, flipX) {
    if (!this.loaded || !this.image) return;
    const fw = this.frameWidth, fh = this.frameHeight;
    const dw = fw * scale, dh = fh * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.translate(Math.round(x + dw), Math.round(y));
      ctx.scale(-1, 1);
      ctx.drawImage(this.image, this.currentFrame * fw, 0, fw, fh, 0, 0, dw, dh);
    } else {
      ctx.drawImage(this.image, this.currentFrame * fw, 0, fw, fh, Math.round(x), Math.round(y), dw, dh);
    }
    ctx.restore();
  }
}

// -----------------------------------------------

class Character {
  constructor(type, flipX = false) {
    this.type = type;
    this.flipX = flipX;
    this.animations = {};   // name -> SpriteAnimator
    this.currentAnim = null;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.baseX = 0;
    this.scale = GameData.SCALE;
    this.blinkTimer = 0;    // white blink on hit
    this.alpha = 1;
    this.visible = true;
  }

  async loadAnimations() {
    const animList = GameData.ANIM_DATA[this.type];
    if (!animList) { console.error('No anim data for', this.type); return; }
    const firstAnimation = animList[0];
    this.scale = GameData.SCALE * GameData.FRAME_SIZE / (firstAnimation.frameHeight || GameData.FRAME_SIZE);
    const promises = animList.map(async a => {
      const anim = new SpriteAnimator(a.frames, a.fps, a.loop, a.frameWidth, a.frameHeight);
      const src = a.src || `assets/sprites/${this.type}/${this.type}_${a.name}.png`;
      await anim.load(src);
      this.animations[a.name] = anim;
    });
    await Promise.all(promises);
    this.play('Idle');
  }

  play(name, onFinish) {
    if (!this.animations[name]) { if (onFinish) setTimeout(onFinish, 400); return; }
    if (this.animations[name].loop && this.currentAnim === name) return;
    this.animations[name].reset();
    if (onFinish) this.animations[name].onFinish = onFinish;
    this.currentAnim = name;
  }

  forcePlay(name, onFinish) {
    if (!this.animations[name]) { if (onFinish) setTimeout(onFinish, 500); return; }
    this.animations[name].reset();
    if (onFinish) this.animations[name].onFinish = onFinish;
    this.currentAnim = name;
  }

  setPos(x, y) {
    this.x = x; this.y = y;
    this.targetX = x; this.baseX = x;
  }

  blink() { this.blinkTimer = 350; }

  update(dt) {
    // Smooth X lerp
    const spd = Math.min(1, dt * 0.009);
    this.x += (this.targetX - this.x) * spd;
    // Blink countdown
    if (this.blinkTimer > 0) this.blinkTimer -= dt;
    // Anim update
    if (this.currentAnim && this.animations[this.currentAnim]) {
      this.animations[this.currentAnim].update(dt);
    }
  }

  draw(ctx) {
    if (!this.visible || !this.currentAnim || !this.animations[this.currentAnim]) return;
    const isBlink = this.blinkTimer > 0 && Math.floor(this.blinkTimer / 80) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = isBlink ? 0.25 : this.alpha;
    this.animations[this.currentAnim].draw(ctx, this.x, this.y, this.scale, this.flipX);
    ctx.restore();
  }
}
