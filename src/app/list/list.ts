import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Person } from '../person';
import { PersonLs } from '../person-ls';

@Component({
  selector: 'app-list',
  imports: [RouterLink],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit {
  private readonly personLs = inject(PersonLs);
  protected people: Person[] = [];
  protected error = '';

  ngOnInit(): void {
    try {
      this.people = this.personLs.getAll();
    } catch {
      this.error = 'Nie udało się odczytać listy z LocalStorage.';
    }
  }

  protected delete(index: number): void {
    try {
      const current = this.personLs.getAll();
      if (JSON.stringify(current[index]) !== JSON.stringify(this.people[index])) {
        this.people = current;
        this.error = 'Lista zmieniła się od wyświetlenia. Wybierz osobę ponownie.';
        return;
      }

      this.personLs.deletePerson(index);
      this.people = this.personLs.getAll();
      this.error = '';
    } catch {
      this.error = 'Nie udało się usunąć osoby z LocalStorage.';
    }
  }
}
