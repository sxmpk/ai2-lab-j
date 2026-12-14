import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PersonLs } from '../person-ls';

@Component({
  selector: 'app-details',
  imports: [RouterLink],
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class Details {
  private readonly personLs = inject(PersonLs);
  protected readonly personId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))),
  );

  protected readonly details = computed(() => {
    const id = this.personId();
    try {
      const person = id && /^\d+$/.test(id) ? this.personLs.getPerson(Number(id)) : undefined;
      return person ? { person } : { error: 'Nie znaleziono osoby o tym indeksie.' };
    } catch {
      return { error: 'Nie udało się odczytać danych z LocalStorage.' };
    }
  });
}
