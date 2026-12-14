import { Routes } from '@angular/router';
import { AddPerson } from './add-person/add-person';
import { Details } from './details/details';
import { List } from './list/list';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: 'list', component: List },
  { path: 'details/:id', component: Details },
  { path: 'add', component: AddPerson },
  { path: '**', component: NotFound },
];
