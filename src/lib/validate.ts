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
