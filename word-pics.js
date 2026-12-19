/* صور الكلمات اللي مالهاش إيموجي — SVG مرسوم عندنا.
   الاسم بيتطابق مع نص الخيار بالحرف، وبعد شيل «ال» التعريف.
   القيمة ممكن تكون إيموجي (بتتكتب كنص) أو <svg> (بيترسم).
   القاعدة: مفيش صورة إلا لو معناها مطابق للكلمة بالظبط — صورة غلط أسوأ من مفيش صورة. */
window.WORD_PIC = {
  'رُمَّان': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="36" r="21" fill="#D8362A"/><circle cx="32" cy="36" r="21" fill="none" stroke="#A8241B" stroke-width="3"/><path d="M26 14h12l-3 8h-6z" fill="#5E8C31"/><path d="M32 14c2-5 7-6 9-4-2 4-5 5-9 4z" fill="#6FA93C"/><g fill="#FFD9D3"><circle cx="25" cy="31" r="2.6"/><circle cx="33" cy="28" r="2.6"/><circle cx="40" cy="33" r="2.6"/><circle cx="29" cy="40" r="2.6"/><circle cx="37" cy="43" r="2.6"/><circle cx="23" cy="44" r="2.6"/></g></svg>',

  /* ---------- إنجليزي: كلمات الحروف (KG1 + KG2) ---------- */
  'apple': '🍎',
  'ball': '⚽',
  'cat': '🐱',
  'dog': '🐶',
  'egg': '🥚',
  'fish': '🐟',
  'goat': '🐐',
  'hat': '🎩',
  'insect': '🐛',
  'kite': '🪁',
  'lion': '🦁',
  'moon': '🌙',
  'nose': '👃',
  'orange': '🍊',
  'pencil': '✏️',
  'queen': '👸',
  'rabbit': '🐰',
  'sun': '☀️',
  'train': '🚂',
  'umbrella': '☂️',
  'van': '🚐',
  'watch': '⌚',
  'zebra': '🦓',
  'jam': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="16" y="14" width="32" height="8" rx="3" fill="#B23A2E"/><rect x="18" y="20" width="28" height="32" rx="5" fill="#F4E3C8"/><rect x="21" y="26" width="22" height="20" rx="3" fill="#C0392B"/><rect x="24" y="30" width="16" height="12" rx="2" fill="#FFF6E6"/><path d="M28 36c2-2 6-2 8 0" stroke="#C0392B" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="18" y="52" width="28" height="4" rx="2" fill="#D9C4A3"/></svg>',
  'xylophone': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="8" y="18" width="48" height="8" rx="4" fill="#C9A227"/><rect x="8" y="42" width="48" height="8" rx="4" fill="#C9A227"/><rect x="13" y="24" width="6" height="20" rx="2" fill="#E74C3C"/><rect x="21" y="25" width="6" height="18" rx="2" fill="#F39C12"/><rect x="29" y="26" width="6" height="16" rx="2" fill="#F1C40F"/><rect x="37" y="27" width="6" height="14" rx="2" fill="#27AE60"/><rect x="45" y="28" width="6" height="12" rx="2" fill="#2980B9"/><circle cx="18" cy="14" r="3" fill="#7F8C8D"/><circle cx="46" cy="14" r="3" fill="#7F8C8D"/></svg>',
  'yo-yo': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M32 6v10" stroke="#8E6E4E" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="38" r="17" fill="#E74C3C"/><circle cx="32" cy="38" r="12" fill="#F5B7B1"/><circle cx="32" cy="38" r="6" fill="#FFF"/><circle cx="32" cy="38" r="17" fill="none" stroke="#B03A2E" stroke-width="3"/></svg>',

  /* ---------- عربي: كلمات KG2 الناقصة ---------- */
  'عِنَب': '🍇',
  'نَحْلَة': '🐝',
  'نَمِر': '🐅',
  'أَخِي': '👦',
  'ظِلّ': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="48" cy="14" r="8" fill="#F5B301"/><ellipse cx="26" cy="52" rx="17" ry="5" fill="#5B6B73" opacity=".55"/><circle cx="26" cy="24" r="6" fill="#243B34"/><path d="M26 31v12" stroke="#243B34" stroke-width="5" stroke-linecap="round"/><path d="M26 35l-7 6M26 35l7 6M26 43l-5 8M26 43l5 8" stroke="#243B34" stroke-width="4" stroke-linecap="round" fill="none"/></svg>',

  /* ---------- عربي: أدوات ومهارات يد (تمهيدي) + كلمات KG1 مواضع ---------- */
  'كورة': '⚽',
  'جزمة': '👟',
  'قلم': '✏️',
  'مسطرة': '📏',
  'مقص': '✂️',
  'سلم': '🪜',
  'مفتاح': '🔑',
  'صمغ': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="22" y="10" width="20" height="12" rx="3" fill="#F39C12"/><rect x="18" y="20" width="28" height="30" rx="5" fill="#EDF3F6"/><rect x="18" y="20" width="28" height="30" rx="5" fill="none" stroke="#B7C6CF" stroke-width="2.5"/><rect x="23" y="28" width="18" height="9" rx="2" fill="#3B82F6"/><rect x="18" y="50" width="28" height="8" rx="3" fill="#F39C12"/><path d="M24 56h16" stroke="#B26A00" stroke-width="2.5" stroke-linecap="round"/></svg>'
};
