/* =========================================================================
   FitnessUp — алгоритм генерации программы тренировок
   Вход: profile (объект, собранный из анкеты survey.html)
   Выход: объект программы { days: [...], nutrition: {...} }
   ========================================================================= */

window.generateProgram = function (profile) {
  const exercises = window.EXERCISES || [];

  // ---- 1. Определяем уровень подготовки (1-3) ----
  // "Сколько времени в день вы проводите на ногах?" не влияет на уровень —
  // влияет вопрос "Занимаетесь ли вы чем-то регулярно?"
  const ACTIVITY_TO_LEVEL = {
    "Нет, давно не занимаюсь": 1,
    "Иногда хожу пешком или делаю зарядку": 1,
    "Занимаюсь разными активностями, но без системы": 2,
    "Регулярно занимаюсь спортом": 3,
  };
  const level = ACTIVITY_TO_LEVEL[profile.activity] || 1;

  // ---- 2. Дней в неделю и упражнений за тренировку ----
  const DAYS_BY_LEVEL = { 1: 2, 2: 3, 3: 4 };
  let exercisesPerDay = { 1: 5, 2: 7, 3: 9 }[level]; // базовое значение, диапазон 5-6/6-8/8-10

  // корректировка по времени на тренировку
  const TIME_ADJUST = {
    "20-30 минут": -1,
    "45 минут": 0,
    "1 час": 0,
    "Больше часа": +1,
  };
  exercisesPerDay += TIME_ADJUST[profile.timePerDay] || 0;
  exercisesPerDay = Math.max(4, Math.min(10, exercisesPerDay));

  const daysPerWeek = DAYS_BY_LEVEL[level];

  // ---- 3. Параметры подходов/повторов по цели ----
  const GOAL_PARAMS = {
    "Избавиться от лишнего веса": { reps: "15-20", rest: "45-60 сек", sets: 3, attrPriority: ["Выносливость", "Баланс"] },
    "Набрать мышечную массу":     { reps: "8-12",  rest: "60-90 сек", sets: 4, attrPriority: ["Сила"] },
    "Быть в тонусе":               { reps: "12-15", rest: "45-60 сек", sets: 3, attrPriority: ["Сила", "Выносливость", "Баланс"] },
  };
  const goalParams = GOAL_PARAMS[profile.goal] || GOAL_PARAMS["Быть в тонусе"];

  // ---- 4. Фокус-зоны (мышечные группы для приоритета) ----
  // "Живот и бока" → Пресс, "Ноги" → Ноги, "Руки" → Руки, "Спина и корпус" → Спина
  const FOCUS_TO_MUSCLE = {
    "Живот и бока": "Пресс",
    "Ноги": "Ноги",
    "Руки": "Руки",
    "Спина и корпус": "Спина",
  };
  const focusMuscles = (profile.focusAreas || []).map(f => FOCUS_TO_MUSCLE[f]).filter(Boolean);

  // ---- 5. Фильтр по сложности (включаем уровень и все уровни ниже) ----
  let pool = exercises.filter(ex => (ex.difficulty || 2) <= level);

  // ---- 6. Приоритизация по атрибутам цели ----
  function attrScore(ex) {
    for (let i = 0; i < goalParams.attrPriority.length; i++) {
      if (ex.attributes.includes(goalParams.attrPriority[i])) {
        return goalParams.attrPriority.length - i; // выше приоритет = больше очков
      }
    }
    return 0;
  }

  // ---- 7. Группировка пула по основной мышечной группе ----
  const MUSCLE_GROUPS = ["Ноги", "Грудь", "Спина", "Руки", "Пресс"];
  const byMuscle = {};
  MUSCLE_GROUPS.forEach(m => byMuscle[m] = []);
  pool.forEach(ex => {
    (ex.muscles || []).forEach(m => {
      if (byMuscle[m]) byMuscle[m].push(ex);
    });
  });

  // сортируем каждую группу по приоритету атрибутов (лучшие — в начале)
  MUSCLE_GROUPS.forEach(m => {
    byMuscle[m].sort((a, b) => attrScore(b) - attrScore(a));
  });

  // ---- 8. Распределение количества упражнений по группам мышц ----
  // Новички — полнотельная тренировка с лёгким уклоном на фокус (+1 к фокус-группам)
  // Средний/продвинутый — фокус-группы получают в 1.5-2x больше слотов
  function buildSlotPlan() {
    const slots = {};
    MUSCLE_GROUPS.forEach(m => slots[m] = 0);

    // Порядок заполнения: сначала фокус-группы (с приоритетом по уровню),
    // затем остальные — по кругу, пока не наберём exercisesPerDay слотов.
    let order;
    if (level === 1) {
      // новички: фокус-группы получают чуть приоритет, но почти равномерно
      const focus = MUSCLE_GROUPS.filter(m => focusMuscles.includes(m));
      const rest = MUSCLE_GROUPS.filter(m => !focusMuscles.includes(m));
      order = [...focus, ...rest, ...MUSCLE_GROUPS]; // повтор для возможных доп. слотов
    } else {
      // средний/продвинутый: фокус-группы встречаются в 2 раза чаще
      const weighted = [];
      MUSCLE_GROUPS.forEach(m => {
        weighted.push(m);
        if (focusMuscles.includes(m)) weighted.push(m);
      });
      order = weighted;
    }

    let i = 0;
    let total = 0;
    while (total < exercisesPerDay) {
      const m = order[i % order.length];
      slots[m]++;
      total++;
      i++;
    }
    return slots;
  }

  // ---- 9. Генерация одного дня тренировки ----
  // используем смещение startOffset, чтобы разные дни недели брали разные упражнения из пула
  function buildDay(dayIndex) {
    const slots = buildSlotPlan();
    const dayExercises = [];
    const usedIds = new Set();

    MUSCLE_GROUPS.forEach(m => {
      const need = slots[m] || 0;
      const groupPool = byMuscle[m] || [];
      let taken = 0;
      let offset = dayIndex; // сдвигаем стартовую точку для разнообразия по дням

      for (let i = 0; i < groupPool.length && taken < need; i++) {
        const ex = groupPool[(i + offset) % groupPool.length];
        if (usedIds.has(ex.id)) continue;
        usedIds.add(ex.id);
        dayExercises.push(ex);
        taken++;
      }
    });

    // если каких-то слотов не хватило (пустая группа в пуле) — дозаполняем из всего пула
    if (dayExercises.length < exercisesPerDay) {
      const sortedPool = [...pool].sort((a, b) => attrScore(b) - attrScore(a));
      let offset = dayIndex;
      for (let i = 0; i < sortedPool.length && dayExercises.length < exercisesPerDay; i++) {
        const ex = sortedPool[(i + offset) % sortedPool.length];
        if (usedIds.has(ex.id)) continue;
        usedIds.add(ex.id);
        dayExercises.push(ex);
      }
    }

    return dayExercises.slice(0, exercisesPerDay).map(ex => ({
      id: ex.id,
      name: ex.name,
      equipment: ex.equipment,
      muscles: ex.muscles,
      attributes: ex.attributes,
      description: ex.description,
      image: ex.image,
      sets: goalParams.sets,
      reps: goalParams.reps,
      rest: goalParams.rest,
    }));
  }

  const days = [];
  for (let d = 0; d < daysPerWeek; d++) {
    days.push({
      dayNumber: d + 1,
      exercises: buildDay(d),
    });
  }

  // ---- 10. Питание и вода ----
  const nutrition = computeNutrition(profile, goalParams);

  return {
    level,
    levelLabel: { 1: "Новичок", 2: "Средний", 3: "Продвинутый" }[level],
    daysPerWeek,
    exercisesPerDay,
    goal: profile.goal,
    days,
    nutrition,
  };
};

/* =========================================================================
   Расчёт калорий, БЖУ и нормы воды
   ========================================================================= */
function computeNutrition(profile, goalParams) {
  const weight = parseFloat(profile.weight) || 70;
  const height = parseFloat(profile.height) || 170;
  const age = profile.age || 30;
  const gender = profile.gender; // 'male' | 'female'

  // Базовый метаболизм — формула Миффлина-Сан Жеора
  let bmr;
  if (gender === "male") {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  // Коэффициент активности по времени на ногах
  const ACTIVITY_FACTOR = {
    "Почти все время сижу": 1.2,
    "Двигаюсь пару часов в день": 1.375,
    "Почти все время в движении": 1.55,
    "Зависит от обстоятельств": 1.375,
  };
  const factor = ACTIVITY_FACTOR[profile.timeOnFeet] || 1.375;
  let tdee = bmr * factor;

  // Корректировка по цели
  let calories;
  if (profile.goal === "Избавиться от лишнего веса") {
    calories = tdee - 400; // дефицит
  } else if (profile.goal === "Набрать мышечную массу") {
    calories = tdee + 300; // избыток
  } else {
    calories = tdee; // поддержание
  }
  calories = Math.round(calories / 10) * 10;

  // БЖУ
  let proteinPerKg, fatPerKg;
  if (profile.goal === "Набрать мышечную массу") {
    proteinPerKg = 2.0; fatPerKg = 1.0;
  } else if (profile.goal === "Избавиться от лишнего веса") {
    proteinPerKg = 1.8; fatPerKg = 0.8;
  } else {
    proteinPerKg = 1.5; fatPerKg = 1.0;
  }
  const protein = Math.round(weight * proteinPerKg);
  const fat = Math.round(weight * fatPerKg);
  const proteinCal = protein * 4;
  const fatCal = fat * 9;
  const carbsCal = Math.max(0, calories - proteinCal - fatCal);
  const carbs = Math.round(carbsCal / 4);

  // Вода: 30-35 мл на кг веса + поправка на активность
  let water = weight * 33;
  if (factor >= 1.55) water += 400; // активным больше
  water = Math.round(water / 50) * 50; // округление до 50 мл

  return {
    calories,
    protein,
    fat,
    carbs,
    waterMl: water,
    waterLiters: (water / 1000).toFixed(1),
  };
}
