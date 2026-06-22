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

const currentIndex   = ref(0)
const selectedAnswer = ref<number | null>(null)
const score          = ref(0)
const earnedPoints   = ref(0)
const phase          = ref<'question' | 'result' | 'done'>('question')

watch(activeQuizId, (id) => {
  if (id) {
    currentIndex.value   = 0
    selectedAnswer.value = null
    score.value          = 0
    earnedPoints.value   = 0
    phase.value          = 'question'
  }
})

const currentQuestion = computed(() => questions.value[currentIndex.value])
const isCorrect = computed(
  () => selectedAnswer.value === currentQuestion.value?.correctIndex,
)

const totalPossiblePoints = computed(() =>
  questions.value.reduce((s, q) => s + q.points, 0),
)

function selectAnswer(index: number) {
  if (selectedAnswer.value !== null || phase.value !== 'question') return
  selectedAnswer.value = index
  if (index === currentQuestion.value.correctIndex) {
    score.value++
    earnedPoints.value += currentQuestion.value.points
  }
  phase.value = 'result'
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    selectedAnswer.value = null
    phase.value          = 'question'
  } else {
    phase.value = 'done'
  }
}

function finish() {
  finishQuiz(activeQuizId.value!, score.value, questions.value.length, earnedPoints.value)
}

const LABELS = ['A', 'B', 'C', 'D']

const scoreRatio = computed(() => score.value / questions.value.length)
const scoreEmoji = computed(() => scoreRatio.value >= 0.8 ? '🎉' : scoreRatio.value >= 0.5 ? '👍' : '📚')
const scoreLabel = computed(() =>
  scoreRatio.value >= 0.8 ? 'Отличный результат!'
  : scoreRatio.value >= 0.5 ? 'Неплохо, есть куда расти!'
  : 'Стоит повторить материал!'
)
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="activeQuizId" class="quiz-overlay" @click.self="cancelQuiz">
        <div class="quiz-modal">

          <!-- Шапка -->
          <div class="quiz-header">
            <span class="quiz-title">{{ quizTitle }}</span>
            <button class="quiz-close" @click="cancelQuiz">✕</button>
          </div>

          <!-- Прогресс + очки -->
          <div v-if="phase !== 'done'" class="quiz-meta">
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: `${((currentIndex + 1) / questions.length) * 100}%` }"
              />
            </div>
            <div class="meta-row">
              <span class="meta-label">Вопрос {{ currentIndex + 1 }} из {{ questions.length }}</span>
              <span class="meta-points">
                ⭐ {{ earnedPoints }} / {{ totalPossiblePoints }} баллов
              </span>
            </div>
          </div>

          <!-- Очки за текущий вопрос -->
          <div v-if="phase === 'question'" class="question-points">
            +{{ currentQuestion.points }} баллов за правильный ответ
          </div>

          <!-- Вопрос -->
          <div v-if="phase !== 'done'" class="quiz-question">
            {{ currentQuestion.question }}
          </div>

          <!-- Варианты -->
          <div v-if="phase !== 'done'" class="quiz-options">
            <button
              v-for="(option, i) in currentQuestion.options"
              :key="i"
              class="quiz-option"
              :class="{
                correct: phase === 'result' && i === currentQuestion.correctIndex,
                wrong:   phase === 'result' && selectedAnswer === i && i !== currentQuestion.correctIndex,
              }"
              :disabled="phase === 'result'"
              @click="selectAnswer(i)"
            >
              <span class="opt-label">{{ LABELS[i] }}</span>
              <span class="opt-text">{{ option }}</span>
            </button>
          </div>

          <!-- Фидбек + объяснение -->
          <Transition name="fade">
            <div v-if="phase === 'result'" class="quiz-feedback" :class="isCorrect ? 'fb-correct' : 'fb-wrong'">
              <div class="fb-title">
                {{ isCorrect ? `✅ Правильно! +${currentQuestion.points} баллов` : `❌ Неверно. Правильный ответ: ${LABELS[currentQuestion.correctIndex]}` }}
              </div>
              <div class="fb-explanation">{{ currentQuestion.explanation }}</div>
            </div>
          </Transition>

          <button v-if="phase === 'result'" class="btn-next" @click="nextQuestion">
            {{ currentIndex < questions.length - 1 ? 'Следующий вопрос →' : 'Посмотреть результат' }}
          </button>

          <!-- Финальный экран -->
          <div v-if="phase === 'done'" class="quiz-done">
            <div class="done-emoji">{{ scoreEmoji }}</div>
            <div class="done-score">{{ score }} / {{ questions.length }}</div>
            <div class="done-points-badge">+{{ earnedPoints }} баллов</div>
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
  background: rgba(0, 0, 0, 0.7);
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
  padding: 28px 30px;
  width: 560px;
  max-width: 94vw;
  max-height: 90vh;
  overflow-y: auto;
  color: #fff;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
}

.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}
.quiz-title { font-size: 17px; font-weight: 700; color: #7eb8ff; }
.quiz-close {
  background: none; border: none; color: #666;
  font-size: 18px; cursor: pointer; padding: 2px 8px; border-radius: 6px;
}
.quiz-close:hover { background: rgba(255,255,255,0.08); color: #fff; }

/* Meta / progress */
.quiz-meta { margin-bottom: 6px; }
.progress-bar {
  height: 5px;
  background: rgba(255,255,255,0.1);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 6px;
}
.progress-fill {
  height: 100%;
  background: #4a9eff;
  border-radius: 3px;
  transition: width 0.3s ease;
}
.meta-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 14px;
}
.meta-label  { font-size: 11px; color: #666; }
.meta-points { font-size: 12px; color: #f0c040; font-weight: 600; }

.question-points {
  display: inline-block;
  background: rgba(240, 192, 64, 0.15);
  border: 1px solid rgba(240, 192, 64, 0.3);
  color: #f0c040;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
  margin-bottom: 12px;
}

.quiz-question {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.6;
  color: #e0e8ff;
  margin-bottom: 18px;
}

.quiz-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}
.quiz-option {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 11px 14px;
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
  background: rgba(74,158,255,0.12);
  border-color: #4a9eff;
  color: #fff;
}
.quiz-option:disabled { cursor: default; }
.quiz-option.correct  { background: rgba(76,175,80,0.18);  border-color: #4caf50; color: #fff; }
.quiz-option.wrong    { background: rgba(244,67,54,0.15);  border-color: #f44336; color: #fff; }

.opt-label {
  flex-shrink: 0;
  width: 24px; height: 24px;
  background: rgba(255,255,255,0.09);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; margin-top: 1px;
}

/* Feedback */
.quiz-feedback {
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 13px;
  margin-bottom: 14px;
}
.fb-correct { background: rgba(76,175,80,0.18); border: 1px solid rgba(76,175,80,0.3); }
.fb-wrong   { background: rgba(244,67,54,0.13); border: 1px solid rgba(244,67,54,0.25); }
.fb-title {
  font-weight: 700;
  margin-bottom: 6px;
  color: #fff;
}
.fb-explanation {
  color: #aab8cc;
  line-height: 1.55;
  font-size: 13px;
}

.btn-next {
  width: 100%; padding: 13px;
  background: #4a9eff; border: none; border-radius: 11px;
  color: #fff; font-size: 15px; font-weight: 600;
  cursor: pointer; transition: background 0.15s;
}
.btn-next:hover { background: #3a8ef0; }

/* Done */
.quiz-done { text-align: center; padding: 12px 0 6px; }
.done-emoji  { font-size: 58px; margin-bottom: 10px; }
.done-score  { font-size: 50px; font-weight: 800; color: #7eb8ff; line-height: 1; }
.done-points-badge {
  display: inline-block;
  margin: 10px 0 6px;
  padding: 5px 18px;
  background: rgba(240,192,64,0.18);
  border: 1px solid rgba(240,192,64,0.35);
  border-radius: 20px;
  color: #f0c040;
  font-size: 18px;
  font-weight: 700;
}
.done-label  { color: #999; margin: 8px 0 24px; font-size: 15px; }
.btn-finish {
  padding: 13px 36px;
  background: #4caf50; border: none; border-radius: 11px;
  color: #fff; font-size: 15px; font-weight: 600;
  cursor: pointer; transition: background 0.15s;
}
.btn-finish:hover { background: #43a047; }

/* Transitions */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s, transform 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.96); }
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
