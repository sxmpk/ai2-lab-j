import { PersonLs } from './person-ls';

describe('PersonLs', () => {
  const service = new PersonLs();
  let stored: string | null;

  beforeEach(() => {
    stored = null;
    spyOn(Storage.prototype, 'getItem').and.callFake(() => stored);
    spyOn(Storage.prototype, 'setItem').and.callFake((_key, value) => (stored = value));
  });

  it('should persist entries, read by index, and remove only valid selections', () => {
    const alice = { firstName: 'Alice', address: {} };
    const bob = { firstName: 'Bob', address: {} };
    expect(service.getAll()).toEqual([]);

    service.addPerson(alice);
    service.addPerson(bob);
    expect(service.getPerson(1)).toEqual(bob);
    expect(service.getPerson(2)).toBeUndefined();

    service.deletePerson(-1);
    service.deletePerson(0.5);
    expect(service.getAll()).toEqual([alice, bob]);
    service.deletePerson(0);
    expect(JSON.parse(stored!)).toEqual([bob]);
  });

  it('should preserve malformed stored data when adding an entry fails', () => {
    stored = '[{"firstName":"Alice"}]';
    expect(() => service.addPerson({ address: {} })).toThrow();
    expect(stored).toBe('[{"firstName":"Alice"}]');
  });
});
