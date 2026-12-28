export interface AwardResult {
  title: string;
  emoji: string;
  subtitle: string;
}

export function pickAward(params: {
  won: boolean;
  diffSec: number;
  accuracy: number;
  wpm: number;
  hadComeback: boolean;
}): AwardResult {
  if (params.won && params.diffSec >= 3) {
    return { title: 'Ghost Got Spooked', emoji: '👻', subtitle: `You won by ${params.diffSec.toFixed(2)}s!` };
  }
  if (params.won && params.hadComeback) {
    return { title: 'Comeback Kid', emoji: '🚀', subtitle: 'Fell behind, then flew past the finish line!' };
  }
  if (params.accuracy < 88) {
    return { title: 'Oops-Prone', emoji: '💥', subtitle: 'Chaos typing, maximum entertainment.' };
  }
  if (params.wpm >= 70) {
    return { title: 'Fastest Fingers', emoji: '⚡', subtitle: `${params.wpm} WPM — blazing speed!` };
  }
  return { title: 'Steady Eddie', emoji: '🏅', subtitle: 'Clean, calm, and consistent!' };
}
