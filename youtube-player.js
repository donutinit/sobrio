// SPDX-License-Identifier: MIT
// YouTube's native player APIs live in the page world. This script only changes its own player.
(() => {
  const root = document.documentElement;
  const config = 'data-sobrio-yt-player';
  let lastPlayer;
  let lastVideo;
  let audioSelected;
  let checkedOptions;
  let timer;

  function controls() {
    return new Set((root.getAttribute(config) ?? '').split(' '));
  }

  function setPlayerOption(player, module, option) {
    try {
      if (player.getOptions?.(module)?.includes?.(option) && player.getOption?.(module, option) === true) {
        player.setOption?.(module, option, false);
      }
    } catch {}
  }

  function originalTrack(player) {
    try {
      const tracks = player.getAvailableAudioTracks?.();
      if (!Array.isArray(tracks) || tracks.length < 2) return false;
      const original = tracks.find((track) => track.isOriginal === true || track.getIsOriginal?.() === true ||
        /\boriginal\b|オリジナル|原始|原版/iu.test(track.getName?.() ?? track.displayName ?? track.name ?? ''));
      if (!original) return false;
      const current = player.getAudioTrack?.();
      if (current === original || (original.id && current?.id === original.id)) return true;
      if (typeof player.setAudioTrack !== 'function') return false;
      player.setAudioTrack(original);
      return true;
    } catch {
      return false;
    }
  }

  function autoChapterState() {
    let response = window.ytInitialPlayerResponse;
    try { response = document.querySelector('#movie_player')?.getPlayerResponse?.() ?? response; } catch {}
    if (response?.videoDetails?.videoId !== new URL(location.href).searchParams.get('v')) return;
    const markers = response?.playerOverlays?.playerOverlayRenderer?.decoratedPlayerBarRenderer
      ?.decoratedPlayerBarRenderer?.playerBar?.multiMarkersPlayerBarRenderer?.markersMap;
    const data = JSON.stringify([response?.engagementPanels, markers]);
    if (data.includes('AUTO_CHAPTERS') && !data.includes('DESCRIPTION_CHAPTERS')) root.setAttribute('data-sobrio-yt-auto-chapters', '');
  }

  function apply() {
    timer = 0;
    const active = controls();
    if (!active.has('hideAiChapters')) root.removeAttribute('data-sobrio-yt-auto-chapters');
    else autoChapterState();
    if (!active.has('originalAudio') && !active.has('stableVolumeOff') && !active.has('ambientOff')) return;
    const player = document.querySelector('#movie_player') ?? document.querySelector('.html5-video-player');
    if (!player) return;
    let video = location.href;
    try { video = player.getVideoData?.()?.video_id ?? video; } catch {}
    if (player !== lastPlayer || video !== lastVideo) {
      lastPlayer = player;
      lastVideo = video;
      audioSelected = false;
      checkedOptions = '';
    }
    if (active.has('originalAudio') && !audioSelected) audioSelected = originalTrack(player);
    const options = `${active.has('stableVolumeOff')}/${active.has('ambientOff')}`;
    if (checkedOptions !== options) {
      checkedOptions = options;
      if (active.has('stableVolumeOff')) setPlayerOption(player, 'audio', 'stableVolume');
      if (active.has('ambientOff')) setPlayerOption(player, 'player', 'ambientMode');
    }
  }

  function schedule() {
    if (root.hasAttribute(config) && !timer) timer = setTimeout(apply, 0);
  }

  new MutationObserver(() => {
    if (!root.hasAttribute(config)) {
      audioSelected = false;
      checkedOptions = '';
      root.removeAttribute('data-sobrio-yt-auto-chapters');
    }
    schedule();
  }).observe(root, { attributes: true, attributeFilter: [config] });
  addEventListener('yt-navigate-finish', () => {
    root.removeAttribute('data-sobrio-yt-auto-chapters');
    schedule();
  }, true);
  addEventListener('yt-player-updated', schedule, true);
  addEventListener('loadedmetadata', schedule, true);
  addEventListener('play', schedule, true);

  if (location.hostname === 'm.youtube.com') {
    addEventListener('visibilitychange', (event) => {
      if (event.isTrusted && document.hidden && controls().has('backgroundPlayback')) event.stopImmediatePropagation();
    }, true);
  }
})();
