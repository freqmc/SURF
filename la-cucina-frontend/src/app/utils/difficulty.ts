/**
 * Маппинг уровней сложности между английским (API/backend)
 * и русским (UI/фильтры) языками.
 */
export const difficultyMap: Record<string, string> = {
  // Из API (английские)
  "newbie": "Новичок",
  "intermediate": "Средний",
  "expert": "Высокий",
  
  // Из API (русские, если backend возвращает так)
  "Новичок": "Новичок",
  "Средний": "Средний",
  "Высокий": "Высокий",
  
  // Fallback на нижний регистр
  "новичок": "Новичок",
  "средний": "Средний",
  "высокий": "Высокий",
};

/**
 * Переводит уровень сложности в русский язык для отображения.
 * Если перевод не найден — возвращает исходное значение.
 */
export function translateDifficulty(difficulty: string): string {
  if (!difficulty) return "Не указан";
  return difficultyMap[difficulty] || difficultyMap[difficulty.toLowerCase()] || difficulty;
}

/**
 * Обратный перевод: из русского в английский (для отправки на backend).
 */
export function difficultyToApi(ruDifficulty: string): string {
  const reverseMap: Record<string, string> = {
    "Новичок": "newbie",
    "Средний": "intermediate",
    "Высокий": "expert",
  };
  return reverseMap[ruDifficulty] || ruDifficulty.toLowerCase();
}
