import './ui/style.css';
import { Game } from './game/game';
import { Ui } from './ui/ui';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const root = document.getElementById('ui') as HTMLElement;

const ui = new Ui(root);
const game = new Game(canvas, ui);
ui.attach(game);

// Prevent page scroll / zoom gestures only while a run is in progress.
document.addEventListener(
  'touchmove',
  (e) => {
    if (document.body.classList.contains('playing')) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener('contextmenu', (e) => {
  if (document.body.classList.contains('playing')) e.preventDefault();
});
document.addEventListener('gesturestart', (e) => e.preventDefault());

// Handle for automated browser tests and the debug console.
(window as unknown as { __atlas: Game }).__atlas = game;
