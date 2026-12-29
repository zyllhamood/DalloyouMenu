/**
 * Copy that only the home page uses. The storefront is Arabic-only, so these
 * live beside the sections rather than in the shared locale files. Everything
 * the earlier home page already said (hero lines, statement, pillars,
 * branches) is reused from i18n as is.
 */

export const COPY = {
  hero: {
    eyebrow: 'Pâtisserie · Chocolaterie · Occasions',
    sub: 'كيك وشوكولاتة وموالح لكل مناسبة، تُصنع يدوياً وتُحضّر طازجة كل يوم.',
    carousel: 'من فترينة داليو',
    orderPiece: 'اطلب هذه القطعة',
  },
  collections: {
    marker: 'تشكيلاتنا',
    title: 'لكل لحظة ما يليق بها',
    sub: 'اختر التشكيلة، واكتشف ما صُنع لأجلها.',
  },
  story: {
    marker: 'حكايتنا',
    gold: ['الحرفة', 'الفرنسية', 'الضيافة', 'السعودية.', 'يدوياً', 'طازجة'],
  },
  gallery: {
    marker: 'من عالم داليو',
  },
  visit: {
    marker: 'زورونا',
    title: 'بانتظاركم',
  },
} as const;
