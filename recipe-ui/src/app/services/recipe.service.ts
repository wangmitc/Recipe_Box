import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Recipe } from '../models/recipe';

const API_BASE = 'http://localhost:5247/api';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private http = inject(HttpClient);
  private readonly url = `${API_BASE}/recipes`;

  private draftRecipe: Recipe | null = null;
  private bypassUnsavedGuard = false;

  setBypassUnsavedGuard(val: boolean) {
    this.bypassUnsavedGuard = val;
  }

  getBypassUnsavedGuard(): boolean {
    return this.bypassUnsavedGuard;
  }

  getAll(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(this.url);
  }

  getById(id: number): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.url}/${id}`);
  }

  create(recipe: Omit<Recipe, 'id'>): Observable<Recipe> {
    return this.http.post<Recipe>(`${this.url}/add`, recipe);
  }

  update(id: number, recipe: Omit<Recipe, 'id'>): Observable<Recipe> {
    return this.http.put<Recipe>(`${this.url}/edit/${id}`, recipe);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/delete/${id}`);
  }

  searchByName(name: string): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(`${this.url}/search`, { params: { name } });
  }

  setDraftRecipe(recipe: Recipe) {
    this.draftRecipe = recipe;
  }

  getDraftRecipe(): Recipe | null {
    return this.draftRecipe;
  }

  clearDraftRecipe() {
    this.draftRecipe = null;
  }
}
