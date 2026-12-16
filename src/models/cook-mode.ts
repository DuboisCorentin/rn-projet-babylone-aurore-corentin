// Mode cuisine pas à pas : transforme les étapes d'une recette en "cartes" à suivre.
// Fonctions pures (sans React ni Firebase), réutilisables pour n'importe quelle recette.

type IngredientLike = { name: string; measure?: string };

export type CookStep = {
  text: string;
  ingredients: string[]; // ingrédients cités dans l'étape (étiquettes)
  timerSeconds: number; // 0 = pas de minuteur pour cette étape
};

// minuscules + sans accents, pour comparer "Crème" et "creme"
function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Durée trouvée dans le texte : "1 h", "1 hour", "15 min", "15 minutes", "1h30".
// On prend la première durée trouvée. 0 si aucune.
export function findDurationSeconds(text: string): number {
  const t = normalize(text);
  const hoursAndMinutes = t.match(/(\d+)\s*h\s*(\d{1,2})\b/);
  if (hoursAndMinutes) return Number(hoursAndMinutes[1]) * 3600 + Number(hoursAndMinutes[2]) * 60;
  const hours = t.match(/(\d+)\s*(h|hr|hrs|hour|hours|heure|heures)\b/);
  const minutes = t.match(/(\d+)\s*(min|mins|minute|minutes)\b/);
  // si les deux sont présents, on garde celui qui apparaît en premier dans la phrase
  if (hours && (!minutes || (hours.index ?? 0) < (minutes.index ?? 0))) return Number(hours[1]) * 3600;
  if (minutes) return Number(minutes[1]) * 60;
  return 0;
}

// Ingrédients dont le premier mot (au singulier) apparaît dans l'étape.
function ingredientsInStep(step: string, ingredients: IngredientLike[]): string[] {
  const text = normalize(step);
  return ingredients
    .filter((ingredient) => {
      const firstWord = normalize(ingredient.name).split(/\s+/)[0].replace(/s$/, "");
      return firstWord.length > 2 && text.includes(firstWord);
    })
    .map((ingredient) => ingredient.name);
}

export function toCookSteps(steps: string[], ingredients: IngredientLike[]): CookStep[] {
  return steps.map((text) => ({
    text,
    ingredients: ingredientsInStep(text, ingredients),
    timerSeconds: findDurationSeconds(text),
  }));
}

// 125 -> "02:05", 3725 -> "1:02:05"
export function formatTimer(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
