export type Contact = {
  name: string;
  phone: string;
  sourceUrl: string;
  lastVerified: string | null;
  verified: boolean;
};
export type ContactBook = Record<string, Contact[]>;

// Unknown categories are dropped. A number listed under two categories appears once.
export const contactsIn = (book: ContactBook, categories: string[]) => {
  const found = categories.flatMap((cat) => (Object.hasOwn(book, cat) ? book[cat] : []));
  return found.filter((c, i) => found.findIndex((other) => other.phone === c.phone) === i);
};
