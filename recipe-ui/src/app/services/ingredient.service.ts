import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Ingredient } from '../models/ingredient';
import { IngredientDto } from '../models/ingredient-dto';
import { IngredientUsage } from '../models/ingredient-usage';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IngredientService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:5247/api/ingredients';

  getIngredients() {
    return this.http.get<Ingredient[]>(this.url);
  }

  createIngredient(dto: IngredientDto) {
    return this.http.post<Ingredient>(`${this.url}/add`, dto);
  }

  searchIngredients(query: string): Observable<Ingredient[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Ingredient[]>(`${this.url}/search`, { params });
  }

  getIngredientById(id: number): Observable<Ingredient> {
    return this.http.get<Ingredient>(`${this.url}/${id}`);
  }

  updateIngredient(id: number, dto: IngredientDto): Observable<Ingredient> {
    return this.http.put<Ingredient>(`${this.url}/edit/${id}`, dto);
  }

  deleteIngredient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/delete/${id}`);
  }

  getRecipesUsingIngredient(id: number): Observable<IngredientUsage[]> {
    return this.http.get<IngredientUsage[]>(`${this.url}/${id}/recipes`);
  }
}
