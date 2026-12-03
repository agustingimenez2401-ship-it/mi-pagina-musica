(() => {
  let selectedTrackId = null;
  let apiPromise = null;
  const players = new Map();
  const rows = () => [...document.querySelectorAll('.track-row')];
  function setPlaying(playing) {
    rows().forEach(row => row.classList.toggle('is-playing', !!playing && row.dataset.id === selectedTrackId));
  }
  document.addEventListener('click', event => {
    const row = event.target.closest?.('.track-row');
    if (!row) return;
    selectedTrackId = row.dataset.id || null;
    setPlaying(false);
  }, true);
  document.addEventListener('play', event => {
    if (event.target instanceof HTMLAudioElement && event.target.closest('#videoFrame')) setPlaying(true);
  }, true);
  document.addEventListener('pause', event => {
    if (event.target instanceof HTMLAudioElement && event.target.closest('#videoFrame')) setPlaying(false);
  }, true);
  document.addEventListener('ended', event => {
    if (event.target instanceof HTMLAudioElement && event.target.closest('#videoFrame')) setPlaying(false);
  }, true);

  function loadPlayerApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;
    apiPromise = new Promise(resolve => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { previous?.(); resolve(window.YT); };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => resolve(null);
      document.head.append(script);
    });
    return apiPromise;
  }
  async function connectFrame(frame) {
    if (!selectedTrackId || !frame?.isConnected || frame.dataset.playbackWatch) return;
    frame.dataset.playbackWatch = 'loading';
    const url = new URL(frame.src, location.href);
    if (url.hostname.includes('youtube') && url.pathname.includes('/embed/')) {
      url.searchParams.set('enablejsapi', '1');
      url.searchParams.set('origin', location.origin);
      if (url.href !== frame.src) frame.src = url.href;
      const api = await loadPlayerApi();
      if (!api?.Player || !frame.isConnected) { delete frame.dataset.playbackWatch; return; }
      try {
        const player = new api.Player(frame, { events: { onStateChange(event) {
          if (event.data === api.PlayerState.PLAYING) setPlaying(true);
          else if (event.data === api.PlayerState.PAUSED || event.data === api.PlayerState.ENDED) setPlaying(false);
        } } });
        players.set(frame, player);
        frame.dataset.playbackWatch = 'ready';
      } catch { delete frame.dataset.playbackWatch; }
    } else {
      delete frame.dataset.playbackWatch;
    }
  }
  const observer = new MutationObserver(records => {
    records.forEach(record => record.removedNodes.forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      const removed = [node, ...node.querySelectorAll('iframe')].filter(el => el.tagName === 'IFRAME');
      removed.forEach(frame => { const player = players.get(frame); if (player) { try { player.destroy(); } catch {} players.delete(frame); } });
    }));
    document.querySelectorAll('#videoFrame iframe,#cinemaPlayer iframe').forEach(connectFrame);
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
