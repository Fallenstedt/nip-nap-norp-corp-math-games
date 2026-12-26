/**
 * Sounds for the games.
 *
 *   const stop = playWinSong();   // when a level is finished
 *   stop();                       // when leaving the results screen
 *
 * Safe to call anywhere: a no-op on the server. If the browser blocks
 * playback (no tap yet), it quietly plays nothing.
 */

const WIN_SONG_SRC = "/techno1.mp3";

const isBrowser = typeof window !== "undefined";

let winSong: HTMLAudioElement | null = null;

/** Play the "level complete" song on a loop, from the start. Returns a function that stops it. */
export function playWinSong(): () => void {
  if (!isBrowser) return () => {};
  winSong ??= new Audio(WIN_SONG_SRC);
  const song = winSong;
  song.loop = true;
  song.currentTime = 0;
  song.play().catch(() => {
    // Autoplay was blocked or the file failed to load: no music, no problem.
  });
  return () => {
    song.pause();
    song.currentTime = 0;
  };
}
