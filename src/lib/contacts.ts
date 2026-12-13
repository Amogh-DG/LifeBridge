import file from '../data/contacts.json';
import { contactsIn, type ContactBook } from './validate';

const book: ContactBook = file;

export const contactsForCategories = (categories: string[]) => contactsIn(book, categories);
