import { RouterModule } from "@angular/router";
import { Header } from "../../components/header/header";
import { Sidebar } from "../../components/sidebar/sidebar";
import { Component } from "@angular/core";

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss'],
  imports: [Sidebar, RouterModule, Header]
})
export class AdminLayoutComponent {}
