import { ref, reactive, computed } from 'vue'

export interface QuizQuestion {
  question: string
  options: string[]
  correctIndex: number
}

export interface QuestTrigger {
  questId: string
  label: string
  x: number
  z: number
  radius: number
}

// ── Зоны для задания "Осмотреться" ──
const ZONES = [
  { id: 'back', label: 'Дальняя часть офиса', check: (_x: number, z: number) => z < 0 },
  { id: 'left', label: 'Левая зона', check: (x: number) => x < -3 },
  { id: 'right', label: 'Правая зона', check: (x: number) => x > 3 },
  { id: 'center', label: 'Центральная зона', check: (x: number, z: number) => Math.abs(x) < 3 && z > 0 },
]

// ── Точки взаимодействия для квизов ──
export const QUEST_TRIGGERS: QuestTrigger[] = [
  { questId: 'quiz-frontend', label: 'Квиз: Frontend-разработка', x: 5, z: -3, radius: 3 },
  { questId: 'quiz-priority', label: 'Квиз: Приоритизация задач', x: -5, z: -2, radius: 3 },
]

// ── Вопросы: Frontend ──
export const FRONTEND_QUESTIONS: QuizQuestion[] = [
  {
    question: 'Что такое Virtual DOM?',
    options: [
      'Облегчённая копия реального DOM, хранящаяся в памяти',
      'Виртуальная машина для выполнения JavaScript',
      'CSS-переменная для управления стилями',
      'Алгоритм сортировки массивов',
    ],
    correctIndex: 0,
  },
  {
    question: 'Какой хук React управляет локальным состоянием компонента?',
    options: ['useState', 'useEffect', 'useRef', 'useMemo'],
    correctIndex: 0,
  },
  {
    question: 'Что такое TypeScript?',
    options: [
      'Статически типизированное надмножество JavaScript',
      'Замена CSS для стилизации компонентов',
      'Шаблонизатор HTML-страниц',
      'Фреймворк для серверной разработки',
    ],
    correctIndex: 0,
  },
  {
    question: 'Что делает Array.map()?',
    options: [
      'Создаёт новый массив, применяя функцию к каждому элементу',
      'Фильтрует элементы массива по условию',
      'Суммирует все элементы массива',
      'Сортирует массив по возрастанию',
    ],
    correctIndex: 0,
  },
  {
    question: 'Что такое REST API?',
    options: [
      'Архитектурный стиль для создания веб-сервисов',
      'Язык программирования для бэкенда',
      'CSS-фреймворк для адаптивной вёрстки',
      'Тип реляционной базы данных',
    ],
    correctIndex: 0,
  },
]

// ── Вопросы: Приоритизация ──
export const PRIORITY_QUESTIONS: QuizQuestion[] = [
  {
    question: 'В проде критичный баг: 70% пользователей не могут войти. Что делаете?',
    options: [
      'Исправить немедленно — это наивысший приоритет',
      'Запланировать на следующий спринт',
      'Создать тикет и ждать code review',
      'Уведомить клиентов и исправить через неделю',
    ],
    correctIndex: 0,
  },
  {
    question: 'Один клиент просит уникальную фичу, которая нужна только ему. Приоритет?',
    options: [
      'Низкий — добавить в бэклог и обсудить с командой',
      'Высший — клиент важен для бизнеса',
      'Критичный — делать немедленно',
      'Средний — делать параллельно с другими задачами',
    ],
    correctIndex: 0,
  },
  {
    question: 'Два таска одинаково важны. Что делаете первым?',
    options: [
      'Более простой — quick win поднимает моральный дух команды',
      'Выбираю случайно',
      'Всегда начинаю со сложного',
      'Жду решения менеджера',
    ],
    correctIndex: 0,
  },
  {
    question: 'До дедлайна 2 дня, и вы понимаете, что не успеваете. Что делаете?',
    options: [
      'Немедленно сообщаю менеджеру и команде',
      'Работаю без сна, никому не говорю',
      'Сдаю незаконченную фичу без предупреждения',
      'Молчу до самого дедлайна',
    ],
    correctIndex: 0,
  },
  {
    question: 'Что такое MVP в контексте разработки продукта?',
    options: [
      'Минимально жизнеспособный продукт с ключевыми функциями',
      'Самая полная и дорогая версия продукта',
      'Прототип без реального кода',
      'Финальная версия перед публичным релизом',
    ],
    correctIndex: 0,
  },
]

// ── Singleton-состояние (module-level) ──
const zonesVisited = reactive(new Set<string>())
const questStatuses = reactive<Record<string, 'active' | 'completed'>>({
  explore: 'active',
  'quiz-frontend': 'active',
  'quiz-priority': 'active',
})
const quizScores = reactive<Record<string, { score: number; total: number }>>({})
const activeQuizId = ref<string | null>(null)
const nearbyTrigger = ref<QuestTrigger | null>(null)

export function useQuestSystem() {
  function updatePlayerPosition(x: number, z: number) {
    // Отслеживаем посещённые зоны
    if (questStatuses.explore !== 'completed') {
      for (const zone of ZONES) {
        if (zone.check(x, z)) zonesVisited.add(zone.id)
      }
      if (zonesVisited.size >= ZONES.length) {
        questStatuses.explore = 'completed'
      }
    }

    // Ищем ближайшую точку взаимодействия
    let found: QuestTrigger | null = null
    for (const trigger of QUEST_TRIGGERS) {
      if (questStatuses[trigger.questId] === 'completed') continue
      const dx = x - trigger.x
      const dz = z - trigger.z
      if (dx * dx + dz * dz < trigger.radius * trigger.radius) {
        found = trigger
        break
      }
    }
    nearbyTrigger.value = found
  }

  function tryInteract() {
    if (nearbyTrigger.value && activeQuizId.value === null) {
      activeQuizId.value = nearbyTrigger.value.questId
    }
  }

  function finishQuiz(questId: string, score: number, total: number) {
    quizScores[questId] = { score, total }
    questStatuses[questId] = 'completed'
    activeQuizId.value = null
  }

  function cancelQuiz() {
    activeQuizId.value = null
  }

  const explorationProgress = computed(() => ({
    visited: zonesVisited.size,
    total: ZONES.length,
  }))

  return {
    questStatuses,
    zonesVisited,
    quizScores,
    activeQuizId,
    nearbyTrigger,
    explorationProgress,
    updatePlayerPosition,
    tryInteract,
    finishQuiz,
    cancelQuiz,
  }
}
