// The one puzzle on the front page: pick the note that came from a chatbot.
(() => {
  const notes = [...document.querySelectorAll('.note')], out = document.getElementById('verdict');
  notes.forEach(n => { n.onclick = () => {
    const right = 'bot' in n.dataset; notes.forEach(m => { m.setAttribute('aria-pressed', m === n); m.classList.remove('right'); });
    if (right) n.classList.add('right');
    out.textContent = right ? "Case closed. \u201cCertainly!\u201d is the chatbot answering, and nobody filled in [Parent's Name]."
      : 'Not that one. Look for something a parent would never leave in a note.';
  }; });
})();
