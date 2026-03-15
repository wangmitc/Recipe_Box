import { Component } from '@angular/core';
import { NgbActiveOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerHome, tablerBook, tablerApple } from '@ng-icons/tabler-icons';

@Component({
  selector: 'app-drawer',
  imports: [RouterLink, RouterLinkActive, NgIcon],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.css',
  standalone: true,
  viewProviders: [provideIcons({ tablerHome, tablerBook, tablerApple })]
})
export class DrawerComponent {
  constructor(public activeOffcanvas: NgbActiveOffcanvas) {}

  closeDrawer() {
    this.activeOffcanvas.dismiss();
  }
}
