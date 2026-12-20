(() => {
  const card = document.querySelector('[data-aztral-video]');
  if (!card) return;
  const video = card.querySelector('video');
  const play = card.querySelector('[data-aztral-video-play]');
  if (!video || !play) return;

  play.addEventListener('click', async () => {
    if (!video.src) video.src = video.dataset.src;
    video.controls = true;
    card.classList.add('is-playing');
    try {
      await video.play();
    } catch {
      card.classList.remove('is-playing');
      video.controls = false;
    }
  });

  video.addEventListener('ended', () => {
    card.classList.remove('is-playing');
    video.controls = false;
    video.load();
  });
})();
