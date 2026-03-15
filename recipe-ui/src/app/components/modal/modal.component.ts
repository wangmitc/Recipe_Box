import { Component, Input, Output, EventEmitter, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ModalButtonVariant = 'primary' | 'danger' | 'secondary' | 'save' | 'cancel';

export interface ModalButton {
  label: string;
  variant: ModalButtonVariant;
  action: () => void;
}

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() showCloseButton = true;
  @Input() buttons: ModalButton[] = [];
  @Input() contentTemplate?: TemplateRef<any>;
  @Input() size: 'sm' | 'lg' | 'xl' | '' = ''; // Bootstrap modal sizes
  
  @Output() modalClosed = new EventEmitter<void>();

  closeModal() {
    this.isOpen = false;
    this.modalClosed.emit();
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  getButtonClass(variant: ModalButtonVariant): string {
    switch (variant) {
      case 'primary':
        return 'btn-primary';
      case 'danger':
        return 'btn-danger';
      case 'save':
        return 'btn-save';
      case 'cancel':
        return 'btn-cancel';
      default:
        return 'btn-cancel';
    }
  }

  getModalSizeClass(): string {
    return this.size ? `modal-${this.size}` : '';
  }
}
