/**
 * Smart Import Parser for EduGrid
 * Parses plain text test blocks into structured { question_text, option_a, option_b, option_c, option_d, correct_option } objects.
 *
 * Supported formats:
 *   1. Question text?
 *   *A) Option 1
 *   B) Option 2
 *   C) Option 3
 *   D) Option 4
 *
 *   or:
 *   1) Question text?
 *   A. Option 1
 *   B. Option 2
 *   C. Option 3
 *   D. Option 4
 *   Javob: B   (or Answer: B / Ответ: B / Key: B / Correct: B)
 */

const OPTION_REGEX = /^\s*([*+])?\s*([A-Da-d])\s*[).:\-]\s*(.+)$/;
const ANSWER_LINE_REGEX =
  /^\s*(?:javob|to['’`]?g['’`]?ri\s+javob|answer|correct|ответ|правильный\s+ответ|key|kalit)\s*[:\-=]?\s*([A-Da-d])\b/i;
const QUESTION_PREFIX_REGEX = /^\s*(?:\d+\s*[).:\-]\s*|savol\s*\d*\s*[:.\-]\s*|question\s*\d*\s*[:.\-]\s*)/i;

export function parseSmartImportText(rawText) {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const results = [];

  let current = null;

  const finalizeCurrent = () => {
    if (!current) return;
    const { questionLines, options, correct } = current;
    const questionText = questionLines
      .join(' ')
      .replace(QUESTION_PREFIX_REGEX, '')
      .trim();

    if (questionText && options.A && options.B && options.C && options.D) {
      results.push({
        tempId: `${Date.now()}-${results.length}-${Math.random().toString(36).slice(2, 6)}`,
        question_text: questionText,
        option_a: options.A.trim(),
        option_b: options.B.trim(),
        option_c: options.C.trim(),
        option_d: options.D.trim(),
        correct_option: correct || 'A',
        inferredCorrect: Boolean(correct),
      });
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      // Blank line ends block if options already started
      if (current && Object.keys(current.options).length >= 4) {
        finalizeCurrent();
      }
      continue;
    }

    // 1. Check answer key line (e.g. "Javob: B", "Answer: C", "Ответ: A")
    const ansMatch = line.match(ANSWER_LINE_REGEX);
    if (ansMatch && current) {
      current.correct = ansMatch[1].toUpperCase();
      continue;
    }

    // 2. Check option line (e.g. "*A) ...", "B. ...", "+C) ...")
    const optMatch = line.match(OPTION_REGEX);
    if (optMatch) {
      if (!current) {
        current = { questionLines: [], options: {}, correct: null };
      }
      const marker = optMatch[1];
      const letter = optMatch[2].toUpperCase();
      let text = optMatch[3].trim();

      // Also support trailing marker like "Toshkent *" or "Toshkent (+)"
      let isCorrect = Boolean(marker);
      if (text.endsWith('*') || text.endsWith('(+)')) {
        isCorrect = true;
        text = text.replace(/(\*|\(\+\))\s*$/, '').trim();
      }

      // If option A appears again when A..D are already filled, start a new question? No, usually new question precedes A.
      current.options[letter] = text;
      if (isCorrect) {
        current.correct = letter;
      }
      continue;
    }

    // 3. Otherwise it's a question line
    if (current && Object.keys(current.options).length > 0) {
      // Previous question already had options, so this line starts a new question
      finalizeCurrent();
    }

    if (!current) {
      current = { questionLines: [line], options: {}, correct: null };
    } else {
      current.questionLines.push(line);
    }
  }

  finalizeCurrent();
  return results;
}

export const SAMPLE_IMPORT_TEXT = {
  uz: `1. O'zbekiston Respublikasining poytaxti qaysi shahar?
*A) Toshkent
B) Samarqand
C) Buxoro
D) Xiva

2. 15 * 4 - 18 ifodaning qiymati nechaga teng?
A) 48
B) 42
C) 36
D) 52
Javob: B

3. HTML tilida eng katta sarlavha tegi qaysi?
A) <head>
B) <h6>
+C) <h1>
D) <title>`,
  ru: `1. Какой город является столицей Узбекистана?
*A) Ташкент
B) Самарканд
C) Бухара
D) Хива

2. Чему равно значение выражения 15 * 4 - 18?
A) 48
B) 42
C) 36
D) 52
Ответ: B

3. Какой тег в HTML задаёт заголовок самого высокого уровня?
A) <head>
B) <h6>
+C) <h1>
D) <title>`,
  en: `1. What is the capital city of Uzbekistan?
*A) Tashkent
B) Samarkand
C) Bukhara
D) Khiva

2. What is the value of 15 * 4 - 18?
A) 48
B) 42
C) 36
D) 52
Answer: B

3. Which HTML tag defines the largest heading?
A) <head>
B) <h6>
+C) <h1>
D) <title>`,
};
