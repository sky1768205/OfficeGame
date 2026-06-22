<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  useQuestSystem,
  FRONTEND_QUESTIONS,
  PRIORITY_QUESTIONS,
  type QuizQuestion,
} from '~/features/quests/useQuestSystem'

const { activeQuizId, finishQuiz, cancelQuiz } = useQuestSystem()

const questions = computed<QuizQuestion[]>(() => {
  if (activeQuizId.value === 'quiz-frontend') return FRONTEND_QUESTIONS
  if (activeQuizId.value === 'quiz-priority') return PRIORITY_QUESTIONS
  return []
})

const quizTitle = computed(() => {
  if (activeQuizId.value === 'quiz-frontend') return '💻 Квиз: Frontend-разработка'
  if (activeQuizId.value === 'quiz-priority') return '📋 Квиз: Приоритизация задач'
  return ''
})

const currentIndex = ref(0)
const selectedAnswer = ref<number | null>(null)
const score = ref(0)
const phase = ref<'question' | 'result' | 'done'>('question')

watch(activeQuizId, (id) => {
  if (id) {
    currentIndex.value = 0
    selectedAnswer.value = null
    score.value = 0
    phase.value = 'question'
  }
})

const currentQuestion = computed(() => questions.value[currentIndex.value])
const isCorrect = computed(
  () => selectedAnswer.value === currentQuestion.value?.correctIndex,
)

function selectAnswer(index: number) {
  if (selectedAnswer.value !== null || phase.value !== 'question') return
  selectedAnswer.value = index
  if (index === currentQuestion.value.correctIndex) score.value++
  phase.value = 'result'
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    selectedAnswer.value = null
    phase.value = 'question'
  } else {
    phase.value = 'done'
  }
}

function finish() {
  finishQuiz(activeQuizId.value!, score.value, questions.value.length)
}

const LABELS = ['A', 'B', 'C', 'D']

const scoreEmoji = computed(() => {
  const ratio = score.value / questions.value.length
  if (ratio >= 0.8) return '🎉'
  if (ratio >= 0.5) return '👍'
  return '📚'
})

const scoreLabel = computed(() => {
  const ratio = score.value / questions.value.length
  if (ratio >= 0.8) return 'Отличный результат!'
  if (ratio >= 0.5) return 'Неплохо, есть куда расти!'
  return 'Стоит повторить материал!'
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="activeQuizId" class="quiz-overlay" @click.self="cancelQuiz">
        <div class="quiz-modal">

          <!-- Шапка -->
          <div class="quiz-header">
            <span class="quiz-title">{{ quizTitle }}</span>
            <button class="quiz-close" title="Закрыть" @click="cancelQuiz">✕</button>
          </div>

          <!-- Прогресс -->
          <div v-if="phase !== 'done'" class="progress-wrap">
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: `${((currentIndex + 1) / questions.length) * 100}%` }"
              />
            </div>
            <span class="progress-label">Вопрос {{ currentIndex + 1 }} из {{ questions.length }}</span>
          </div>

          <!-- Вопрос -->
          <div v-if="phase !== 'done'" class="quiz-question">
            {{ currentQuestion.question }}
          </div>

          <!-- Варианты ответа -->
          <div v-if="phase !== 'done'" class="quiz-options">
            <button
              v-for="(option, i) in currentQuestion.options"
              :key="i"
              class="quiz-option"
              :class="{
                correct: phase === 'result' && i === currentQuestion.correctIndex,
                wrong: phase === 'result' && selectedAnswer === i && i !== currentQuestion.correctIndex,
              }"
              :disabled="phase === 'result'"
              @click="selectAnswer(i)"
            >
              <span class="opt-label">{{ LABELS[i] }}</span>
              <span class="opt-text">{{ option }}</span>
            </button>
          </div>

          <!-- Обратная связь -->
          <Transition name="fade">
            <div
              v-if="phase === 'result'"
              class="quiz-feedback"
              :class="isCorrect ? 'fb-correct' : 'fb-wrong'"
            >
              {{
                isCorrect
                  ? '✅ Правильно!'
                  : `❌ Неверно. Правильный ответ: ${LABELS[currentQuestion.correctIndex]}`
              }}
            </div>
          </Transition>

          <!-- Кнопка далее -->
          <button v-if="phase === 'result'" class="btn-next" @click="nextQuestion">
            {{ currentIndex < questions.length - 1 ? 'Следующий вопрос →' : 'Посмотреть результат' }}
          </button>

          <!-- Экран результата -->
          <div v-if="phase === 'done'" class="quiz-done">
            <div class="done-emoji">{{ scoreEmoji }}</div>
            <div class="done-score">{{ score }} / {{ questions.length }}</div>
            <div class="done-label">{{ scoreLabel }}</div>
            <button class="btn-finish" @click="finish">Завершить квиз</button>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.quiz-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  font-family: sans-serif;
}

.quiz-modal {
  background: #12192e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  padding: 30px;
  width: 540px;
  max-width: 92vw;
  color: #fff;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
}

/* Header */
.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.quiz-title {
  font-size: 17px;
  font-weight: 700;
  color: #7eb8ff;
}
.quiz-close {
  background: none;
  border: none;
  color: #666;
  font-size: 18px;
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 6px;
  line-height: 1;
}
.quiz-close:hover { background: rgba(255,255,255,0.08); color: #fff; }

/* Progress */
.progress-wrap { margin-bottom: 20px; }
.progress-bar {
  height: 5px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 5px;
}
.progress-fill {
  height: 100%;
  background: #4a9eff;
  border-radius: 3px;
  transition: width 0.3s ease;
}
.progress-label {
  font-size: 11px;
  color: #666;
}

/* Question */
.quiz-question {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.55;
  color: #e0e8ff;
  margin-bottom: 20px;
}

/* Options */
.quiz-options {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 16px;
}
.quiz-option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 15px;
  background: rgba(255,255,255,0.04);
  border: 2px solid rgba(255,255,255,0.09);
  border-radius: 11px;
  color: #ccc;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, background 0.15s, color 0.15s;
}
.quiz-option:not(:disabled):hover {
  background: rgba(74, 158, 255, 0.12);
  border-color: #4a9eff;
  color: #fff;
}
.quiz-option:disabled { cursor: default; }
.quiz-option.correct {
  background: rgba(76, 175, 80, 0.18);
  border-color: #4caf50;
  color: #fff;
}
.quiz-option.wrong {
  background: rgba(244, 67, 54, 0.15);
  border-color: #f44336;
  color: #fff;
}

.opt-label {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  background: rgba(255,255,255,0.09);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  margin-top: 1px;
}

/* Feedback */
.quiz-feedback {
  padding: 10px 14px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 14px;
}
.fb-correct { background: rgba(76, 175, 80, 0.2); color: #81c784; }
.fb-wrong   { background: rgba(244, 67, 54, 0.15); color: #e57373; }

/* Buttons */
.btn-next {
  width: 100%;
  padding: 13px;
  background: #4a9eff;
  border: none;
  border-radius: 11px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.btn-next:hover { background: #3a8ef0; }

/* Done screen */
.quiz-done {
  text-align: center;
  padding: 16px 0 8px;
}
.done-emoji  { font-size: 60px; margin-bottom: 12px; }
.done-score  { font-size: 52px; font-weight: 800; color: #7eb8ff; line-height: 1; }
.done-label  { color: #999; margin: 10px 0 28px; font-size: 16px; }
.btn-finish {
  padding: 13px 36px;
  background: #4caf50;
  border: none;
  border-radius: 11px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.btn-finish:hover { background: #43a047; }

/* Transitions */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s, transform 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.96); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
