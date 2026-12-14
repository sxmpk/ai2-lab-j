import { Injectable } from '@angular/core';
import { Person } from './person';

@Injectable({
  providedIn: 'root',
})
export class PersonLs   {
  readonly KEY = 'stored-people-data';

  getAll(): Person[] {
    const stored = localStorage.getItem(this.KEY);
    if (stored === null) return [];

    const people: unknown = JSON.parse(stored);
    if (!Array.isArray(people) || !people.every(isPerson)) {
      throw new Error('Dane kontaktów w LocalStorage mają nieprawidłowy format.');
    }

    return people;
  }

  getPerson(index: number): Person | undefined {
    return this.getAll()[index];
  }

  addPerson(person: Person): void {
    const people = this.getAll();
    people.push(person);
    localStorage.setItem(this.KEY, JSON.stringify(people));
  }

  deletePerson(index: number): void {
    const people = this.getAll();
    if (!Number.isInteger(index) || index < 0 || index >= people.length) return;

    people.splice(index, 1);
    localStorage.setItem(this.KEY, JSON.stringify(people));
  }
}

function isPerson(value: unknown): value is Person {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  const { firstName, lastName, age, address } = value as Partial<Person>;
  if (!address || typeof address !== 'object' || Array.isArray(address)) return false;

  return (
    [firstName, lastName, address.city, address.street, address.postCode].every(
      (field) => field === undefined || typeof field === 'string',
    ) &&
    (age === undefined || (typeof age === 'number' && Number.isFinite(age)))
  );
}
