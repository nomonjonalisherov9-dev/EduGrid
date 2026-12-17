const LETTERS = ['A', 'B', 'C', 'D'];
const VARIANT_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Fisher-Yates unbiased shuffle returning a new array.
 */
export function fisherYatesShuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates N exam variants + unified answer keys from a pool of questions.
 */
export function generateExamVariants({
  questions,
  variantCount = 2,
  questionsPerVariant = 10,
  shuffleQuestions = true,
  shuffleOptions = true,
}) {
  const safeCount = Math.min(Math.max(1, Number(variantCount) || 1), 26);
  const safePerVariant = Math.min(
    Math.max(1, Number(questionsPerVariant) || 1),
    questions.length
  );

  const variants = [];
  const answerKeys = [];

  for (let v = 0; v < safeCount; v += 1) {
    const label = VARIANT_LETTERS[v] || `${v + 1}`;

    const orderedPool = shuffleQuestions ? fisherYatesShuffle(questions) : [...questions];
    const selected = orderedPool.slice(0, safePerVariant);

    const variantQuestions = [];
    const keys = [];

    selected.forEach((q, idx) => {
      const baseOptions = [
        { origLetter: 'A', text: q.option_a },
        { origLetter: 'B', text: q.option_b },
        { origLetter: 'C', text: q.option_c },
        { origLetter: 'D', text: q.option_d },
      ];

      const finalOptionsList = shuffleOptions
        ? fisherYatesShuffle(baseOptions)
        : baseOptions;

      const mappedOptions = {};
      let newCorrectLetter = q.correct_option;

      finalOptionsList.forEach((opt, optIdx) => {
        const newLetter = LETTERS[optIdx];
        mappedOptions[newLetter] = opt.text;
        if (opt.origLetter === q.correct_option) {
          newCorrectLetter = newLetter;
        }
      });

      variantQuestions.push({
        number: idx + 1,
        id: q.id,
        question_text: q.question_text,
        difficulty: q.difficulty,
        options: mappedOptions,
        correct_option: newCorrectLetter,
      });

      keys.push({
        number: idx + 1,
        answer: newCorrectLetter,
      });
    });

    variants.push({
      label,
      questions: variantQuestions,
    });

    answerKeys.push({
      label,
      keys,
    });
  }

  return { variants, answerKeys };
}

/**
 * Formats unified answer keys as clean copyable text.
 */
export function formatAnswerKeysText(answerKeys, variantWord = 'Variant', title = 'EduGrid') {
  const lines = [`=== ${title} ===`, ''];
  answerKeys.forEach((vk) => {
    const pairs = vk.keys.map((k) => `${k.number}-${k.answer}`).join('  ');
    lines.push(`${variantWord} ${vk.label}: ${pairs}`);
  });
  return lines.join('\n');
}

/**
 * Generates a Microsoft Word (.doc) compatible HTML document and triggers download.
 */
export function downloadWordDocument({
  title,
  institution,
  variants,
  answerKeys,
  includeStudentHeader,
  labels,
}) {
  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const variantsHtml = variants
    .map(
      (variant, vIdx) => `
      <div style="${vIdx > 0 ? 'page-break-before: always;' : ''} margin-bottom: 24px;">
        ${institution ? `<p style="text-align:center; font-size:11pt; color:#475569; margin:0 0 4px 0;">${escapeHtml(institution)}</p>` : ''}
        <h2 style="text-align:center; margin:0 0 6px 0; font-size:15pt; color:#0F172A;">${escapeHtml(title)}</h2>
        <p style="text-align:center; font-weight:bold; font-size:12pt; margin:0 0 14px 0; color:#4F46E5;">${escapeHtml(labels.variantLabel)} ${escapeHtml(variant.label)}</p>
        ${
          includeStudentHeader
            ? `<table style="width:100%; border-collapse:collapse; margin-bottom:16px; font-size:10.5pt;">
                <tr>
                  <td style="padding:4px 0;">${escapeHtml(labels.studentName)}</td>
                  <td style="padding:4px 0; text-align:right;">${escapeHtml(labels.studentGroup)}</td>
                </tr>
                <tr>
                  <td style="padding:4px 0;">${escapeHtml(labels.studentDate)}</td>
                  <td></td>
                </tr>
              </table>`
            : ''
        }
        ${variant.questions
          .map(
            (q) => `
          <div style="margin-bottom:12px;">
            <p style="margin:0 0 4px 0; font-weight:bold; font-size:11pt;">${q.number}. ${escapeHtml(q.question_text)}</p>
            <table style="width:100%; border-collapse:collapse; font-size:10.5pt; margin-left:14px;">
              <tr>
                <td style="width:50%; padding:2px 8px 2px 0;">A) ${escapeHtml(q.options.A)}</td>
                <td style="width:50%; padding:2px 0;">B) ${escapeHtml(q.options.B)}</td>
              </tr>
              <tr>
                <td style="width:50%; padding:2px 8px 2px 0;">C) ${escapeHtml(q.options.C)}</td>
                <td style="width:50%; padding:2px 0;">D) ${escapeHtml(q.options.D)}</td>
              </tr>
            </table>
          </div>
        `
          )
          .join('')}
      </div>
    `
    )
    .join('');

  const maxQ = answerKeys[0]?.keys?.length || 0;
  const keysRows = Array.from({ length: maxQ }, (_, i) => {
    const cells = answerKeys
      .map(
        (vk) =>
          `<td style="border:1px solid #CBD5E1; padding:5px 8px; text-align:center; font-weight:bold;">${vk.keys[i]?.answer || '-'}</td>`
      )
      .join('');
    return `<tr><td style="border:1px solid #CBD5E1; padding:5px 8px; text-align:center; font-weight:bold; background:#F8FAFC;">${i + 1}</td>${cells}</tr>`;
  }).join('');

  const keysHeader = answerKeys
    .map(
      (vk) =>
        `<th style="border:1px solid #CBD5E1; padding:6px 8px; background:#EEF2FF; color:#312E81;">${escapeHtml(labels.variantLabel)} ${escapeHtml(vk.label)}</th>`
    )
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
      </head>
      <body style="font-family: Calibri, Arial, sans-serif; color:#0F172A; line-height:1.4;">
        ${variantsHtml}
        <div style="page-break-before: always;">
          <h2 style="text-align:center; margin:0 0 12px 0; font-size:14pt;">${escapeHtml(title)} — ${escapeHtml(labels.answerKeysTitle)}</h2>
          <table style="width:100%; border-collapse:collapse; font-size:10.5pt;">
            <thead>
              <tr>
                <th style="border:1px solid #CBD5E1; padding:6px 8px; background:#F1F5F9;">#</th>
                ${keysHeader}
              </tr>
            </thead>
            <tbody>
              ${keysRows}
            </tbody>
          </table>
          <p style="margin-top:18px; font-size:9pt; color:#64748B; text-align:center;">EduGrid — No'monjon Alisherov (@nomonjon_alisherov)</p>
        </div>
      </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(title || 'EduGrid-Test').replace(/[^\w\s-]/g, '').trim() || 'EduGrid-Test'}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
