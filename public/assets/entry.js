window.closeEntry = function () {
  const entry = document.querySelector('#entry');
  if (!entry || entry.hidden || entry.classList.contains('is-leaving')) return;
  entry.classList.add('is-leaving');
  window.setTimeout(() => {
    entry.hidden = true;
    entry.classList.remove('is-leaving');
  }, 500);
};

