// Portada del vídeo con un botón grande. Sin JavaScript quedan los controles del navegador.
(() => {
  const video = document.querySelector('.film video');
  const play = document.querySelector('.film .play');
  if (!video || !play) return;
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => {
    play.hidden = true;
    video.controls = true;
    video.play();
    video.focus();
  });
})();
