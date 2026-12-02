let timerInterval: any = null;
let isGamePausedForBackground = false;
let gameTimeElapsed = 0;
let matchTimeRemaining = 0;

export function getGameTimeElapsed(): number {
  return gameTimeElapsed;
}

export function setGameTimeElapsed(val: number): void {
  gameTimeElapsed = val;
}

export function getMatchTimeRemaining(): number {
  return matchTimeRemaining;
}

export function setMatchTimeRemaining(val: number): void {
  matchTimeRemaining = val;
}

export function stopTimer(): void {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

export function pauseGameTimer(): void {
  const gameView = typeof document !== 'undefined' ? document.getElementById('game-view') : null;
  if (gameView && !gameView.classList.contains('hidden') && timerInterval) {
    stopTimer();
    isGamePausedForBackground = true;
  }
}

export function startTimer(
  limitSeconds: number = 0,
  onTick: (timeElapsed: number, matchTimeRemaining: number) => void,
  onExpired: () => void
): void {
  stopTimer();
  matchTimeRemaining = limitSeconds;

  timerInterval = setInterval(() => {
    gameTimeElapsed++;

    if (limitSeconds > 0) {
      matchTimeRemaining--;
      onTick(gameTimeElapsed, matchTimeRemaining);

      if (matchTimeRemaining <= 0) {
        stopTimer();
        onExpired();
      }
    } else {
      onTick(gameTimeElapsed, matchTimeRemaining);
    }
  }, 1000);
}

export function resumeGameTimer(
  onTick: (timeElapsed: number, matchTimeRemaining: number) => void,
  onExpired: () => void
): void {
  const gameView = typeof document !== 'undefined' ? document.getElementById('game-view') : null;
  if (isGamePausedForBackground && gameView && !gameView.classList.contains('hidden')) {
    isGamePausedForBackground = false;
    startTimer(matchTimeRemaining > 0 ? matchTimeRemaining : 0, onTick, onExpired);
  }
}
