import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerChefHat, tablerHome, tablerBook, tablerApple } from '@ng-icons/tabler-icons'
import { RouterLink, RouterLinkActive } from '@angular/router'
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { DrawerComponent } from '../drawer/drawer.component';

@Component({
  selector: 'app-nav-bar',
  imports: [NgIcon, RouterLink, RouterLinkActive],
  viewProviders: [provideIcons({ tablerChefHat, tablerHome, tablerBook, tablerApple })],
  standalone: true,
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent {
  constructor(private offcanvasService: NgbOffcanvas) {}

  openDrawer() {
    this.offcanvasService.open(DrawerComponent, { position: 'end', scroll: false });
  }
}
