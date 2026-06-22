<script setup lang="ts">
import * as THREE from 'three'
import { onMounted, onUnmounted, ref } from 'vue'
import { loadGltf } from '~/shared/lib/three/loadGltf'
import { setupLights } from '~/shared/lib/three/setupLights'
import { Character } from '~/entities/character/Character'
import { usePlayerMovement } from '~/features/player-movement/usePlayerMovement'
import { useQuestSystem, QUEST_TRIGGERS } from '~/features/quests/useQuestSystem'
import QuestPanel from '~/widgets/quest-panel/QuestPanel.vue'
import QuizModal from '~/widgets/quiz-modal/QuizModal.vue'
import MainMenu from '~/widgets/main-menu/MainMenu.vue'

// ─────────────────────────────────────────────────────────────
// КОНСТАНТЫ — двигайте эти числа, чтобы расставить модели по-другому
// ─────────────────────────────────────────────────────────────

// Путь к модели офиса (локация)
const OFFICE_URL = '/models/cartoon_office/scene.gltf'

// Желаемая ширина офиса в метрах (по самой длинной горизонтальной стороне).
// Модель офиса может быть нарисована в каких угодно "сырых" единицах —
// мы автоматически считаем коэффициент масштаба, чтобы офис стал именно такого размера.
const OFFICE_TARGET_WIDTH = 24

// Границы комнаты (мировые координаты), за которые НЕ выпускаем героя и камеру.
// КАК НАСТРОИТЬ: подойдите героем вплотную к каждой стене, посмотрите x/z на
// индикаторе внизу слева и впишите эти значения сюда.
const ROOM_MIN_X = -8 // левая стена
const ROOM_MAX_X = 8 // правая стена
const ROOM_MIN_Z = -4.5 // задняя стена
const ROOM_MAX_Z = 9 // передняя стена (вход)

// Рост главного героя в метрах.
const PLAYER_HEIGHT = 3.2

// Позиция игрока при старте игры [x, y, z], в метрах
const PLAYER_START_POSITION: THREE.Vector3Tuple = [0, 0, 7]
// Поворот игрока при старте (рад). Math.PI = лицом вглубь офиса (−Z)
const PLAYER_START_ROTATION = Math.PI

// ─────────────────────────────────────────────────────────────

const { updatePlayerPosition, tryInteract, nearbyTrigger, questStatuses } = useQuestSystem()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const playerCoords = ref('x: 0.0  z: 0.0')
const gameStarted = ref(false)

function startGame() {
  gameStarted.value = true
}

// E — взаимодействие с точками квизов
function onGlobalKeyDown(e: KeyboardEvent) {
  if (e.code === 'KeyE') tryInteract()
}

let renderer: THREE.WebGLRenderer | null = null
let animationFrameId: number | null = null
let playerMovement: { update: (delta: number) => void; dispose: () => void } | null = null

function handleResize(camera: THREE.PerspectiveCamera) {
  if (!renderer) return
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

onMounted(async () => {
  if (!canvasRef.value) return

  // ── Базовая настройка сцены, камеры и рендерера ──
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x87ceeb) // голубое небо

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.set(0, 3.2, 5.5)

  renderer = new THREE.WebGLRenderer({ canvas: canvasRef.value, antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  // Ограничиваем pixel ratio (на retina-экранах x3 и больше не нужен — только лишняя нагрузка)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true

  setupLights(scene)

  // ── Офис ──
  // Своего пола НЕ создаём: у модели офиса уже есть собственный пол.
  // Если добавить ещё одну плоскость на той же высоте y=0, два пола начинают
  // "мерцать" (z-fighting) — это и выглядит как дрожание экрана при движении.
  const officeGltf = await loadGltf(OFFICE_URL)

  // Считаем габариты офиса ДО масштабирования, чтобы понять, во сколько раз его увеличить/уменьшить
  const officeRawSize = new THREE.Vector3()
  new THREE.Box3().setFromObject(officeGltf.scene).getSize(officeRawSize)
  const officeScale = OFFICE_TARGET_WIDTH / Math.max(officeRawSize.x, officeRawSize.z)

  console.log(
    '[GameScene] office — raw size:',
    `x=${officeRawSize.x.toFixed(2)} y=${officeRawSize.y.toFixed(2)} z=${officeRawSize.z.toFixed(2)}`,
    `→ scale=${officeScale.toFixed(4)} (ширина ${OFFICE_TARGET_WIDTH}м)`
  )

  officeGltf.scene.scale.setScalar(officeScale)
  officeGltf.scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.receiveShadow = true
    }
  })
  scene.add(officeGltf.scene)

  // ── Границы комнаты (заданы вручную константами выше) ──
  const movementBounds = {
    minX: ROOM_MIN_X,
    maxX: ROOM_MAX_X,
    minZ: ROOM_MIN_Z,
    maxZ: ROOM_MAX_Z,
  }

  // ── Маркеры точек квизов (светящиеся кольца на полу) ──
  const triggerMarkers: { mesh: THREE.Mesh; questId: string }[] = []
  const MARKER_COLORS: Record<string, number> = {
    'quiz-frontend': 0x4a9eff,
    'quiz-priority': 0xff9f4a,
  }
  for (const trigger of QUEST_TRIGGERS) {
    const geom = new THREE.RingGeometry(0.7, 1.0, 40)
    const mat = new THREE.MeshBasicMaterial({
      color: MARKER_COLORS[trigger.questId] ?? 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
    const ring = new THREE.Mesh(geom, mat)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(trigger.x, 0.05, trigger.z)
    scene.add(ring)
    triggerMarkers.push({ mesh: ring, questId: trigger.questId })
  }

  window.addEventListener('keydown', onGlobalKeyDown)
  cleanupHandlers.push(() => window.removeEventListener('keydown', onGlobalKeyDown))

  // ── Игрок (модель MMain) ──
  const player = new Character({
    name: 'MMain (игрок)',
    url: '/models/MMain/scene.gltf',
    position: PLAYER_START_POSITION,
    rotationY: PLAYER_START_ROTATION,
    targetHeight: PLAYER_HEIGHT,
  })
  await player.load()
  scene.add(player.object)

  // Персонажи с анимацией — их миксеры нужно обновлять каждый кадр
  const animatedCharacters: Character[] = []
  if (player.mixer) animatedCharacters.push(player)

  // ── Управление игроком + орбитальная камера (мышь) + границы + коллизия камеры об офис ──
  playerMovement = usePlayerMovement(
    player.object,
    camera,
    renderer.domElement,
    movementBounds,
    officeGltf.scene
  )

  // ── Игровой цикл через delta-time (THREE.Clock) ──
  const clock = new THREE.Clock()

  function animate() {
    // Ограничиваем delta сверху — если вкладка была неактивна (или это самый первый кадр),
    // getDelta() может вернуть большой скачок, из-за которого игрок/камера дёрнутся
    const delta = Math.min(clock.getDelta(), 0.1)
    playerMovement?.update(delta)
    for (const character of animatedCharacters) character.update(delta)
    const deg = Math.round((player.object.rotation.y * 180) / Math.PI)
    playerCoords.value =
      `x: ${player.object.position.x.toFixed(1)}  z: ${player.object.position.z.toFixed(1)}`

    // Обновляем квест-систему (зоны + ближайшие триггеры)
    updatePlayerPosition(player.object.position.x, player.object.position.z)

    // Анимируем маркеры квизов (пульсация масштаба и скрытие выполненных)
    const t = performance.now() / 1000
    for (let i = 0; i < triggerMarkers.length; i++) {
      const { mesh, questId } = triggerMarkers[i]
      const done = questStatuses[questId] === 'completed'
      mesh.visible = !done
      if (!done) {
        const s = 1 + 0.18 * Math.sin(t * 2.5 + i * Math.PI)
        mesh.scale.set(s, s, s)
      }
    }

    renderer?.render(scene, camera)
    animationFrameId = requestAnimationFrame(animate)
  }
  animate()

  // ── Обработка изменения размера окна ──
  const onResize = () => handleResize(camera)
  window.addEventListener('resize', onResize)

  // Сохраняем для очистки при размонтировании
  cleanupHandlers.push(() => window.removeEventListener('resize', onResize))
  cleanupHandlers.push(() => {
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose())
        } else {
          object.material.dispose()
        }
      }
    })
  })
})

// Список функций очистки, заполняется в onMounted (т.к. там создаются ресурсы)
const cleanupHandlers: Array<() => void> = []

onUnmounted(() => {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
  }
  playerMovement?.dispose()
  renderer?.dispose()
  cleanupHandlers.forEach((handler) => handler())
})
</script>

<template>
  <!-- Главное меню -->
  <Transition name="menu-fade">
    <MainMenu v-if="!gameStarted" @play="startGame" />
  </Transition>

  <canvas ref="canvasRef" class="game-canvas" />

  <!-- Управление -->
  <div v-if="gameStarted" class="hint-hud">WASD / стрелки — ходьба · мышь — поворот камеры · E — взаимодействие</div>

  <!-- Координаты -->
  <div v-if="gameStarted" class="coords-hud">{{ playerCoords }}</div>

  <!-- Журнал заданий -->
  <QuestPanel v-if="gameStarted" />

  <!-- Подсказка взаимодействия -->
  <Transition name="interact-fade">
    <div v-if="gameStarted && nearbyTrigger" class="interact-hud">
      <span class="interact-key">E</span>
      {{ nearbyTrigger.label }}
    </div>
  </Transition>

  <!-- Модалка квиза -->
  <QuizModal />
</template>

<style scoped>
.game-canvas {
  display: block;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.coords-hud {
  position: fixed;
  left: 12px;
  bottom: 12px;
  padding: 6px 10px;
  font-family: monospace;
  font-size: 14px;
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 6px;
  pointer-events: none;
}

.hint-hud {
  position: fixed;
  left: 12px;
  top: 12px;
  padding: 6px 10px;
  font-family: sans-serif;
  font-size: 13px;
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 6px;
  pointer-events: none;
}

.interact-hud {
  position: fixed;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: rgba(15, 20, 40, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 30px;
  font-family: sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  pointer-events: none;
  backdrop-filter: blur(6px);
}

.interact-key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: #4a9eff;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
}

.interact-fade-enter-active,
.interact-fade-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.interact-fade-enter-from,
.interact-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px);
}

.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: opacity 0.5s ease;
}
.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
}
</style>
