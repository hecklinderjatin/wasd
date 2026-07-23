import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FaultyTerminalComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  readonly systems = [
    { code: '01', title: 'DISCOVER', text: 'Browse a focused catalogue of worlds, experiments, and independent releases.' },
    { code: '02', title: 'COLLECT', text: 'Build a personal library with clean ownership, progress, and play status.' },
    { code: '03', title: 'CONNECT', text: 'Join a platform built for players, publishers, moderators, and support teams.' }
  ];
}
