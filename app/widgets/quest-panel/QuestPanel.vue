<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  useQuestSystem,
  EXPLORE_POINTS,
  FRONTEND_QUESTIONS,
  PRIORITY_QUESTIONS,
} from '~/features/quests/useQuestSystem'

const {
  questStatuses,
  explorationProgress,
  quizScores,
  totalPoints,
  completedCount,
  totalQuestCount,
} = useQuestSystem()

const isOpen = ref(true)

const maxFrontend  = FRONTEND_QUESTIONS.reduce((s, q) => s + q.points, 0)
const maxPriority  = PRIORITY_QUESTIONS.reduce((s, q) => s + q.points, 0)

const quests = computed(() => [
  {
    id: 'explore',
    icon: '🗺️',
    title: 'Осмотреться в офисе',
    status: questStatuses.explore,
    detail:
      questStatuses.explore === 'completed'
        ? `Офис изучен! +${EXPLORE_POINTS} баллов`
        : `Зоны: ${explorationProgress.value.visited} / ${explorationProgress.value.total}`,
    points: EXPLORE_POINTS,
  },
  {
    id: 'quiz-frontend',
    icon: '💻',
    title: 'Квиз: Frontend',
    status: questStatuses['quiz-frontend'],
    detail:
      questStatuses['quiz-frontend'] === 'completed'
        ? `${quizScores['quiz-frontend']?.score}/${quizScores['quiz-frontend']?.total} ответов · +${quizScores['quiz-frontend']?.points} баллов`
        : 'Синее кольцо — правая часть офиса',
    points: maxFrontend,
  },
  {
    id: 'quiz-priority',
    icon: '📋',
    title: 'Квиз: Приоритизация',
    status: questStatuses['quiz-priority'],
    detail:
      questStatuses['quiz-priority'] === 'completed'
        ? `${quizScores['quiz-priority']?.score}/${quizScores['quiz-priority']?.total} ответов · +${quizScores['quiz-priority']?.points} баллов`
        : 'Оранжевое кольцо — левая часть офиса',
    points: maxPriority,
  },
])
</script>

<template>
  <div class="quest-panel">
    <!-- Очки — всегда видны -->
    <div class="score-bar">
      <span class="score-icon">⭐</span>
      <span class="score-value">{{ totalPoints }}</span>
      <span class="score-label">баллов</span>
      <span class="score-sep">·</span>
      <span class="score-quests">{{ completedCount }}/{{ totalQuestCount }} заданий</span>
    </div>

    <button class="quest-toggle" @click="isOpen = !isOpen">
      <span>📋 Задания</span>
      <span>{{ isOpen ? '▲' : '▼' }}</span>
    </button>

    <Transition name="panel">
      <div v-if="isOpen" class="quest-list">
        <div
          v-for="quest in quests"
          :key="quest.id"
          class="quest-item"
          :class="quest.status"
        >
          <div class="quest-header">
            <span class="quest-icon">{{ quest.icon }}</span>
            <span class="quest-title">{{ quest.title }}</span>
            <span class="quest-pts">{{ quest.status === 'completed' ? '✅' : `+${quest.points}` }}</span>
          </div>
          <div class="quest-detail">{{ quest.detail }}</div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.quest-panel {
  position: fixed;
  top: 12px;
  right: 12px;
  width: 272px;
  font-family: sans-serif;
  font-size: 13px;
  color: #fff;
  z-index: 10;
  user-select: none;
}

.score-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 7px 14px;
  background: rgba(15, 20, 40, 0.88);
  border: 1px solid rgba(240, 192, 64, 0.35);
  border-radius: 10px 10px 0 0;
  backdrop-filter: blur(6px);
}
.score-icon  { font-size: 15px; }
.score-value { font-size: 18px; font-weight: 800; color: #f0c040; }
.score-label { font-size: 12px; color: #a08030; margin-right: 2px; }
.score-sep   { color: #444; }
.score-quests{ font-size: 12px; color: #7a90ad; }

.quest-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 14px;
  background: rgba(15, 20, 40, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top: none;
  border-radius: 0;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(6px);
}

.quest-list {
  background: rgba(15, 20, 40, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top: none;
  border-radius: 0 0 10px 10px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  backdrop-filter: blur(6px);
}

.quest-item {
  padding: 9px 11px;
  border-radius: 8px;
  border-left: 3px solid #555;
  background: rgba(255, 255, 255, 0.05);
}
.quest-item.active    { border-left-color: #4a9eff; }
.quest-item.completed { border-left-color: #4caf50; }

.quest-header {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 3px;
}
.quest-icon  { font-size: 14px; }
.quest-title { flex: 1; font-weight: 600; font-size: 12px; }
.quest-pts   { font-size: 11px; color: #f0c040; font-weight: 700; white-space: nowrap; }
.quest-item.completed .quest-pts { color: #4caf50; }

.quest-detail {
  color: #888;
  font-size: 11px;
  padding-left: 22px;
  line-height: 1.4;
}

.panel-enter-active, .panel-leave-active { transition: opacity 0.2s, transform 0.2s; }
.panel-enter-from, .panel-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
