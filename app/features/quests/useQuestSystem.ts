import { ref, reactive, computed } from 'vue'

export interface QuizQuestion {
  question: string
  options: string[]
  correctIndex: number
  points: number // очки за правильный ответ
  explanation: string // объяснение правильного ответа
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
  { id: 'back',   label: 'Дальняя часть офиса', check: (_x: number, z: number) => z < 0 },
  { id: 'left',   label: 'Левая зона',           check: (x: number) => x < -3 },
  { id: 'right',  label: 'Правая зона',          check: (x: number) => x > 3 },
  { id: 'center', label: 'Центральная зона',     check: (x: number, z: number) => Math.abs(x) < 3 && z > 0 },
]

export const ZONE_COUNT = ZONES.length
export const EXPLORE_POINTS = 50 // баллы за завершение разведки

// ── Точки взаимодействия для квизов ──
export const QUEST_TRIGGERS: QuestTrigger[] = [
  { questId: 'quiz-frontend', label: 'Квиз: Frontend-разработка', x: 5,  z: -3, radius: 3 },
  { questId: 'quiz-priority', label: 'Квиз: Приоритизация задач', x: -5, z: -2, radius: 3 },
]

// ── Вопросы: Frontend (усложнённые) ──
export const FRONTEND_QUESTIONS: QuizQuestion[] = [
  {
    question: 'Какой из следующих алгоритмов используется в React для сравнения виртуального DOM?',
    options: [
      'Reconciliation (алгоритм согласования) с эвристикой O(n)',
      'Полное сравнение деревьев за O(n³)',
      'Алгоритм Дейкстры',
      'BFS-обход с мемоизацией узлов',
    ],
    correctIndex: 0,
    points: 20,
    explanation: 'React использует эвристический алгоритм согласования O(n), предполагая, что элементы одного типа дают схожие деревья.',
  },
  {
    question: 'Что произойдёт при вызове setState внутри useEffect без массива зависимостей?',
    options: [
      'Бесконечный цикл: setState → ре-рендер → useEffect → setState...',
      'setState выполнится один раз при монтировании',
      'React выбросит ошибку на этапе компиляции',
      'Состояние обновится, но эффект больше не запустится',
    ],
    correctIndex: 0,
    points: 25,
    explanation: 'useEffect без зависимостей запускается после каждого рендера. setState провоцирует ре-рендер, что снова запускает эффект — бесконечный цикл.',
  },
  {
    question: 'Что такое замыкание (closure) в JavaScript?',
    options: [
      'Функция, сохраняющая доступ к переменным внешнего лексического окружения после его завершения',
      'Специальный тип объекта для хранения приватных данных',
      'Механизм блокировки асинхронных операций',
      'Способ объявления констант в строгом режиме',
    ],
    correctIndex: 0,
    points: 20,
    explanation: 'Замыкание возникает, когда функция «запоминает» переменные из области видимости, где была создана, даже если та область уже завершила работу.',
  },
  {
    question: 'Чем Promise.all() отличается от Promise.allSettled()?',
    options: [
      'all() выбрасывает ошибку при первом rejected; allSettled() ждёт все промисы и возвращает их статусы',
      'all() работает параллельно, allSettled() — последовательно',
      'allSettled() быстрее, так как не обрабатывает ошибки',
      'Разницы нет — оба метода возвращают только успешные результаты',
    ],
    correctIndex: 0,
    points: 25,
    explanation: 'Promise.all() "падает" при первом rejected. Promise.allSettled() дожидается всех промисов и возвращает массив объектов {status, value/reason}.',
  },
  {
    question: 'Что такое CSS specificity и какой из селекторов имеет наибольший вес?',
    options: [
      'inline style (1,0,0,0) > #id (0,1,0,0) > .class (0,0,1,0) > tag (0,0,0,1)',
      'tag > .class > #id > inline style',
      'Все селекторы имеют одинаковый вес, побеждает последний',
      '#id и .class имеют одинаковый вес',
    ],
    correctIndex: 0,
    points: 20,
    explanation: 'Специфичность вычисляется по формуле (inline, id, class/attr/pseudo-class, tag). Inline-стили перекрывают всё (кроме !important).',
  },
  {
    question: 'Что делает оператор `??` (nullish coalescing) в отличие от `||`?',
    options: [
      '`??` возвращает правый операнд только если левый null или undefined; `||` — при любом falsy-значении (0, "", false)',
      '`??` работает только с числами, `||` — с любыми типами',
      'Они идентичны по поведению',
      '`??` проверяет наличие свойства в объекте',
    ],
    correctIndex: 0,
    points: 25,
    explanation: 'Ключевое отличие: `0 ?? "default"` вернёт 0, а `0 || "default"` вернёт "default", потому что 0 является falsy.',
  },
  {
    question: 'Что такое Event Loop в JavaScript?',
    options: [
      'Механизм, позволяющий JS (однопоточному) выполнять асинхронные операции через очереди задач (task queue) и микрозадач (microtask queue)',
      'Встроенный цикл for…of для обхода событий DOM',
      'Паттерн проектирования для управления состоянием',
      'Цикл жизни компонента в React',
    ],
    correctIndex: 0,
    points: 30,
    explanation: 'Event Loop проверяет стек вызовов и, если он пуст, берёт задачи из очередей. Microtask queue (Promise) имеет приоритет над task queue (setTimeout).',
  },
]

// ── Вопросы: Приоритизация (усложнённые) ──
export const PRIORITY_QUESTIONS: QuizQuestion[] = [
  {
    question: 'Команда использует Scrum. В середине спринта заказчик требует добавить срочную фичу. Правильные действия?',
    options: [
      'Обсудить с Product Owner: оценить срочность, при необходимости прервать спринт или добавить в следующий',
      'Немедленно добавить задачу в текущий спринт',
      'Отказать — спринт нельзя менять ни при каких условиях',
      'Выполнить фичу самостоятельно в нерабочее время',
    ],
    correctIndex: 0,
    points: 25,
    explanation: 'По Scrum только Product Owner управляет бэклогом. Срочная фича может стать причиной прерывания спринта — это решение PO и команды совместно.',
  },
  {
    question: 'Что такое техдолг (technical debt) и как правильно с ним работать?',
    options: [
      'Это "стоимость" быстрых, но неоптимальных решений. Нужно регулярно выделять время (20%) на его погашение',
      'Финансовые долги команды перед заказчиком за задержки',
      'Баги, оставленные намеренно для следующего спринта',
      'Документация, которую не успели написать',
    ],
    correctIndex: 0,
    points: 20,
    explanation: 'Технический долг накапливается при компромиссных решениях. Лучшая практика — планировать его погашение регулярно, а не откладывать до критической точки.',
  },
  {
    question: 'По матрице Эйзенхауэра, задача "срочная и важная" должна быть:',
    options: [
      'Выполнена немедленно лично вами',
      'Делегирована другому сотруднику',
      'Запланирована на конкретную дату',
      'Удалена из списка задач',
    ],
    correctIndex: 0,
    points: 20,
    explanation: 'В матрице Эйзенхауэра: срочное+важное — делаем сами немедленно; важное+не срочное — планируем; срочное+не важное — делегируем; остальное — удаляем.',
  },
  {
    question: 'Команда обнаружила, что velocity падает 3 спринта подряд. Первый шаг?',
    options: [
      'Провести ретроспективу, выявить причины и составить план улучшений',
      'Увеличить количество задач в спринте для компенсации',
      'Заменить членов команды, которые "тормозят"',
      'Перейти с Scrum на Kanban немедленно',
    ],
    correctIndex: 0,
    points: 30,
    explanation: 'Падение velocity — симптом, не диагноз. Ретроспектива позволяет выявить реальную причину: перегрузка, технический долг, нечёткие требования и т.д.',
  },
  {
    question: 'Как правильно декомпозировать задачу для оценки в Story Points?',
    options: [
      'Разбить на подзадачи до 1–3 дней, учесть риски и неопределённость, сравнить с эталонной задачей',
      'Оценить в часах и умножить на 8',
      'Дать одинаковую оценку всем задачам во избежание споров',
      'Оценивает только тимлид, остальные не участвуют',
    ],
    correctIndex: 0,
    points: 25,
    explanation: 'Story Points — относительная оценка. Декомпозиция и сравнение с "базовой" задачей (эталоном) дают более точный результат, чем перевод в часы.',
  },
  {
    question: 'Два критичных бага и одна важная фича — все с одинаковым дедлайном. Ваш порядок?',
    options: [
      'Сначала баги по убыванию влияния на пользователей, фича — последней',
      'Сначала фича, так как её видно клиенту',
      'Делать всё параллельно, переключаясь каждый час',
      'Подбросить монетку — все задачи равнозначны',
    ],
    correctIndex: 0,
    points: 25,
    explanation: 'Баги влияют на существующих пользователей сейчас. Фича добавляет ценность, но не устраняет проблему. Исправляем по влиянию: от большего к меньшему.',
  },
  {
    question: 'Что такое Definition of Done (DoD) в Scrum?',
    options: [
      'Чёткий список критериев, при выполнении которых задача считается завершённой (код, тесты, ревью, деплой)',
      'Дата финального релиза продукта',
      'Подпись заказчика под каждой задачей',
      'Количество Story Points, выполненных за спринт',
    ],
    correctIndex: 0,
    points: 20,
    explanation: 'DoD — соглашение команды о минимальном наборе условий завершения задачи. Без чёткого DoD у разных людей разное понимание "готово".',
  },
]

// ── Singleton-состояние ──
const zonesVisited  = reactive(new Set<string>())
const questStatuses = reactive<Record<string, 'active' | 'completed'>>({
  explore:       'active',
  'quiz-frontend': 'active',
  'quiz-priority': 'active',
})
const quizScores    = reactive<Record<string, { score: number; total: number; points: number }>>({})
const totalPoints   = ref(0)
const activeQuizId  = ref<string | null>(null)
const nearbyTrigger = ref<QuestTrigger | null>(null)

export function useQuestSystem() {
  function updatePlayerPosition(x: number, z: number) {
    if (questStatuses.explore !== 'completed') {
      for (const zone of ZONES) {
        if (zone.check(x, z)) zonesVisited.add(zone.id)
      }
      if (zonesVisited.size >= ZONES.length) {
        questStatuses.explore = 'completed'
        totalPoints.value += EXPLORE_POINTS
      }
    }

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

  function finishQuiz(questId: string, score: number, total: number, earnedPoints: number) {
    quizScores[questId]    = { score, total, points: earnedPoints }
    questStatuses[questId] = 'completed'
    totalPoints.value     += earnedPoints
    activeQuizId.value     = null
  }

  function cancelQuiz() {
    activeQuizId.value = null
  }

  const explorationProgress = computed(() => ({
    visited: zonesVisited.size,
    total:   ZONE_COUNT,
  }))

  const completedCount = computed(
    () => Object.values(questStatuses).filter(s => s === 'completed').length,
  )

  const totalQuestCount = computed(() => Object.keys(questStatuses).length)

  return {
    questStatuses,
    zonesVisited,
    quizScores,
    totalPoints,
    activeQuizId,
    nearbyTrigger,
    explorationProgress,
    completedCount,
    totalQuestCount,
    updatePlayerPosition,
    tryInteract,
    finishQuiz,
    cancelQuiz,
  }
}
