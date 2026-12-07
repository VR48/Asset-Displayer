export function showTransitions(asset, sequences) {
  const panel = document.querySelector('#transitions');
  const player = panel.querySelector('video');
  player.pause();
  player.removeAttribute('src');
  player.load();
  const sequence = sequences.find(item => item.assets.includes(asset.number));
  panel.hidden = !sequence;
  if (!sequence) return;
  const stages = sequence.stages;
  const select = panel.querySelector('select');
  const stageName = s => '#' + s.number + ' · ' + s.label;
  select.replaceChildren(...stages.slice(0, -1).map((s, i) =>
    new Option(s.label + ' → ' + stages[i + 1].label, String(i))));
  select.value = String(Math.min(stages.length - 2, Math.max(0, stages.findIndex(s => s.number === asset.number))));
  player.src = 'transitions/' + sequence.key + '.mp4';
  function showJoin() {
    const i = Number(select.value);
    panel.querySelectorAll('figure').forEach((figure, offset) => {
      const s = stages[i + offset];
      const endpoint = offset ? 'start' : 'end';
      figure.querySelector('img').src = 'transitions/' + s.number + '-' + endpoint + '.png';
      figure.querySelector('figcaption').textContent = stageName(s) + ' · ' + endpoint;
    });
  }
  select.onchange = showJoin;
  panel.querySelector('#play-join').onclick = async () => {
    const next = stages[Number(select.value) + 1];
    player.currentTime = Math.max(stages[Number(select.value)].start, next.start - 0.75);
    try { await player.play(); }
    catch { panel.querySelector('output').textContent = 'Use the video controls to play this join.'; }
  };
  player.ontimeupdate = () => {
    const s = stages.findLast(stage => stage.start <= player.currentTime);
    panel.querySelector('output').textContent = s ? stageName(s) : '';
  };
  panel.querySelector('output').textContent = stageName(stages[0]);
  showJoin();
}
