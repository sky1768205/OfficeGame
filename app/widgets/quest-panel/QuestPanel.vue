<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuestSystem } from '~/features/quests/useQuestSystem'

const { questStatuses, explorationProgress, quizScores } = useQuestSystem()

const isOpen = ref(true)

const quests = computed(() => [
  {
    id: 'explore',
    icon: '🗺️',
    title: 'Осмотреться в офисе',
    status: questStatuses.explore,
    detail:
      questStatuses.explore === 'completed'
        ? 'Офис полностью изучен!'
        : `Зоны: ${explorationProgress.value.visited} / ${explorationProgress.value.total}`,
  },
  {
    id: 'quiz-frontend',
    icon: '💻',
    title: 'Квиз: Frontend-разработка',
    status: questStatuses['quiz-frontend'],
    detail:
      questStatuses['quiz-frontend'] === 'completed'
        ? `Результат: ${quizScores['quiz-frontend']?.score} / ${quizScores['quiz-frontend']?.total}`
        : 'Найдите светящийся круг в правой части офиса',
  },
  {
    id: 'quiz-priority',
    icon: '📋',
    title: 'Квиз: Приоритизация задач',
    status: questStatuses['quiz-priority'],
    detail:
      questStatuses['quiz-priority'] === 'completed'
        ? `Результат: ${quizScores['quiz-priority']?.score} / ${quizScores['quiz-priority']?.total}`
        : 'Найдите светящийся круг в левой части офиса',
  },
])

const completedCount = computed(() => quests.value.filter((q) => q.status === 'completed').length)
</script>

<template>
  <div class="quest-panel">
    <button class="quest-toggle" @click="isOpen = !isOpen">
      <span>📋 Задания ({{ completedCount }}/{{ quests.length }})</span>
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
            <span class="quest-badge">{{ quest.status === 'completed' ? '✅' : '🔵' }}</span>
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
  width: 270px;
  font-family: sans-serif;
  font-size: 13px;
  color: #fff;
  z-index: 10;
  user-select: none;
}

.quest-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 14px;
  background: rgba(15, 20, 40, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px 10px 0 0;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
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
.quest-item.active { border-left-color: #4a9eff; }
.quest-item.completed { border-left-color: #4caf50; }

.quest-header {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 4px;
}
.quest-title {
  flex: 1;
  font-weight: 600;
  font-size: 13px;
}
.quest-detail {
  color: #aaa;
  font-size: 11px;
  padding-left: 24px;
}

/* transition */
.panel-enter-active,
.panel-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
