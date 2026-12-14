import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Person } from '../person';
import { PersonLs } from '../person-ls';

@Component({
  selector: 'app-add-person',
  imports: [FormsModule, RouterLink],
  templateUrl: './add-person.html',
  styleUrl: './add-person.css',
})
export class AddPerson {
  private readonly personLs = inject(PersonLs);
  private readonly router = inject(Router);
  protected readonly person: Person = { address: {} };
  protected error = '';

  protected save(): void {
    const firstName = this.person.firstName?.trim();
    const lastName = this.person.lastName?.trim();
    const age = this.person.age ?? undefined;

    if (!firstName || !lastName) {
      this.error = 'Podaj imię i nazwisko.';
      return;
    }

    if (age !== undefined && (!Number.isInteger(age) || age < 0)) {
      this.error = 'Podaj wiek jako nieujemną liczbę całkowitą.';
      return;
    }

    try {
      this.personLs.addPerson({ ...this.person, firstName, lastName, age });
    } catch {
      this.error = 'Nie udało się zapisać danych w LocalStorage.';
      return;
    }

    void this.router.navigate(['/list']);
  }
}
