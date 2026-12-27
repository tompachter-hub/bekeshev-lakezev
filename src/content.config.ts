import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// ערכי "סוג" מטבלת התגיות במסמך האפיון
export const KINDS = [
  'מהלך פדגוגי',
  'דילמה',
  'רעיון מהמליאה',
  'מאמר או מקור',
  'קישור חיצוני',
  'תוצר מורה',
  'שיעור',
  'כלי',
] as const;

// ערכי "סוג ריווח" (שנת בקשב לקצב)
export const RITUAL_TYPES = [
  'משחק',
  'שיח',
  'סרטון',
  'בחירה לימודית',
  'בחירה משחקית',
  'חושית',
  'עצירה וגמישות בזמן',
  'יצירה',
  'דף עבודה',
] as const;

const years = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/years' }),
  schema: z.object({
    title: z.string(),
    hebrewYear: z.string(),
    current: z.boolean().default(false),
    description: z.string().default(''),
    order: z.number(), // לסידור: מספר גבוה = שנה מאוחרת יותר
  }),
});

const meetings = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/meetings' }),
  schema: z.object({
    year: z.string(),
    number: z.number(),
    date: z.coerce.date(),
    title: z.string(),
    summary: z.string(),
    nextTask: z.string().optional(),
    photos: z
      .array(z.object({ src: z.string(), alt: z.string() }))
      .default([]),
    whatsapp: z.string().optional(),
    draft: z.boolean().default(false), // טיוטה: מוצגת רק בהרצה מקומית, לא באתר החי
  }),
});

const items = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/items' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(KINDS),
    year: z.string(),
    meeting: z.string().optional(),
    ritualType: z.enum(RITUAL_TYPES).optional(),
    author: z.string().default('תום'),
    summary: z.string().default(''),
    url: z.string().optional(),
    whyRead: z.string().optional(),
    file: z.string().optional(),
    duration: z.string().optional(), // משך הריווח, למשל "5 דקות"
    studentTeam: z.boolean().default(false), // ריווח שצוות הווי וגיבוש של התלמידים מכין ומעביר
    draft: z.boolean().default(false),
  }),
});

const bots = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/bots' }),
  schema: z.object({
    name: z.string(),
    year: z.string(),
    url: z.string().optional(), // ריק = הקישור עוד לא מוכן
    howTo: z.string(),
    order: z.number().default(0),
  }),
});

// לוח מפגשים – קובץ אחד לכל שנה. קבצים שמתחילים בקו תחתון (_) הם תבניות ולא מוצגים.
const schedule = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/schedule' }),
  schema: z.object({
    year: z.string(),
    sessions: z
      .array(
        z.object({
          date: z.coerce.date(),
          time: z.string().optional(), // למשל "14:00–15:30"
          place: z.string().optional(),
          topic: z.string().optional(),
          cancelled: z.boolean().default(false), // מפגש שבוטל: מוצג בלוח עם הסימון "בוטל" ולא נספר
        }),
      )
      .default([]),
  }),
});

// עבודת הסיכום השנתית – קובץ אחד לכל שנה
const summaries = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/summaries' }),
  schema: z.object({
    year: z.string(),
    title: z.string(),
    file: z.string().optional(), // קובץ להורדה, למשל media/summary-tashpaz.pdf
    fileLabel: z.string().optional(), // הטקסט על כפתור ההורדה
    draft: z.boolean().default(false),
  }),
});

// ״ההגה״ – מיומנויות של ניהול עצמי. קובץ אחד לכל מיומנות, ובו פיגום לכל אחת מחמש השכבות.
export const CLUSTERS = ['ניהול עצמי', 'היכרות עצמית ועבודה עם אחרים'] as const;

const hegeh = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/hegeh' }),
  schema: z.object({
    order: z.number(),
    cluster: z.enum(CLUSTERS),
    name: z.string(),
    desc: z.string(),
    official: z.string(), // הקישור למסמך דמות הבוגר
    embed: z.string(), // הנחיה לפרומפט: איך משלבים את המיומנות בתוך המשימה
    levels: z
      .array(
        z.object({
          goal: z.string(), // מטרה בשפת התלמיד
          steps: z.array(z.string()).min(2).max(5),
          frames: z.array(z.string()).min(1),
          check: z.array(z.string()).min(1),
        }),
      )
      .length(5), // א׳, ב׳–ג׳, ד׳–ה׳, ו׳–ז׳, ח׳
  }),
});

export const collections = { years, meetings, items, bots, schedule, summaries, hegeh };
