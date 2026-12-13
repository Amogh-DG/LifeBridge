import file from '../data/contacts.json';
import { contactsIn, keepKnown, type ContactBook } from './validate';

const book: ContactBook = file;

export const contactsForCategories = (categories: string[]) => contactsIn(book, categories);
// For untrusted input such as model output: only contacts.json records come back.
export const validateContacts = (proposed: unknown) => keepKnown(book, proposed);
