<script setup lang="ts">
defineEmits<{ play: [] }>()
</script>

<template>
  <div class="menu-overlay">
    <div class="menu-card">

      <div class="logo">
        <span class="logo-icon">🏢</span>
        <h1 class="logo-title">Chulakov<span class="accent">Crossing</span></h1>
      </div>

      <p class="subtitle">
        Добро пожаловать в офис!<br>
        Осмотритесь, пройдите квизы и докажите,<br>
        что вы настоящий фронтенд-разработчик.
      </p>

      <div class="controls-preview">
        <div class="ctrl-item"><kbd>WASD</kbd><span>Движение</span></div>
        <div class="ctrl-item"><kbd>🖱 Мышь</kbd><span>Камера</span></div>
        <div class="ctrl-item"><kbd>E</kbd><span>Взаимодействие</span></div>
      </div>

      <button class="btn-play" @click="$emit('play')">
        <span class="play-icon">▶</span>
        Начать игру
      </button>

    </div>
  </div>
</template>

<style scoped>
.menu-overlay {
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at 50% 40%, #1a2540 0%, #0b0f1e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  font-family: sans-serif;
}

.menu-card {
  text-align: center;
  color: #fff;
  padding: 48px 56px;
  max-width: 480px;
  width: 90vw;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  backdrop-filter: blur(12px);
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.5);
}

.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}

.logo-icon {
  font-size: 56px;
  filter: drop-shadow(0 0 20px rgba(74, 158, 255, 0.6));
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}

.logo-title {
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0;
  color: #fff;
}

.accent {
  color: #4a9eff;
}

.subtitle {
  color: #9aafcc;
  font-size: 15px;
  line-height: 1.7;
  margin: 0 0 32px;
}

.controls-preview {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 36px;
  flex-wrap: wrap;
}

.ctrl-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #7a90ad;
}

kbd {
  display: inline-block;
  padding: 5px 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 8px;
  font-size: 12px;
  font-family: monospace;
  color: #c8d8f0;
  white-space: nowrap;
}

.btn-play {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 16px 48px;
  background: linear-gradient(135deg, #4a9eff, #2d6fd4);
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  box-shadow: 0 8px 32px rgba(74, 158, 255, 0.4);
}

.btn-play:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(74, 158, 255, 0.55);
}

.btn-play:active {
  transform: translateY(0);
}

.play-icon {
  font-size: 16px;
}
</style>
