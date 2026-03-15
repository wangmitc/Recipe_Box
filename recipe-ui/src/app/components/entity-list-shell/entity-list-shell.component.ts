import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';

@Component({
  selector: 'app-entity-list-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, SearchBarComponent],
  templateUrl: './entity-list-shell.component.html',
  styleUrl: './entity-list-shell.component.css'
})
export class EntityListShellComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() addButtonText: string = 'Add';
  @Input() addButtonLink: string | any[] = '/';
  @Input() searchPlaceholder: string = 'Search...';
  @Input() showTopAddButton: boolean = true;

  @Input() itemsLength: number = 0;
  @Input() loading: boolean = false;

  @Output() search = new EventEmitter<string>();

  onSearch(term: string) {
    this.search.emit(term);
  }
}
