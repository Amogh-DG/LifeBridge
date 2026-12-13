export type Contact = {
  name: string;
  phone: string;
  sourceUrl: string;
  lastVerified: string | null;
  verified: boolean;
};
export type ContactBook = Record<string, Contact[]>;

// TODO placeholders are hidden until the owner fills them in.
const real = (c: Contact) => c.phone !== 'TODO';

// Unknown categories are dropped.
export const contactsIn = (book: ContactBook, categories: string[]) =>
  [...new Set(categories)].flatMap((cat) => (Object.hasOwn(book, cat) ? book[cat].filter(real) : []));

// Drops anything whose phone is not in the book, and returns the book's record, never the input's text.
export function keepKnown(book: ContactBook, proposed: unknown): Contact[] {
  if (!Array.isArray(proposed)) return [];
  const known = Object.values(book).flat().filter(real);
  const found = proposed.map((p) => known.find((c) => c.phone === p?.phone));
  return [...new Set(found.filter((c) => c !== undefined))];
}
