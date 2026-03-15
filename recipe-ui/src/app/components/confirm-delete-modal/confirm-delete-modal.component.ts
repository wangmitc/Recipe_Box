import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalComponent, ModalButton } from '../modal/modal.component';

@Component({
  selector: 'app-confirm-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './confirm-delete-modal.component.html',
})
export class ConfirmDeleteModalComponent {
  @Input() isOpen = false;
  @Input() name = '';
  @Input() entityLabel: string = 'item';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  get buttons(): ModalButton[] {
    return [
      { label: 'Cancel', variant: 'cancel', action: () => this.cancelled.emit() },
      { label: 'Delete', variant: 'danger', action: () => this.confirmed.emit() },
    ];
  }
}
