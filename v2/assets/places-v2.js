// Adapt the existing shared Places integration to both V2 quote forms.
import { enhancePlacesFields } from './places-autocomplete.js';
const forms = [...document.querySelectorAll('#hero-orcamento,.formbox')];
const privacyMount = document.querySelector('#places-privacy-note');
const groups = forms.map(form => ({
  form,
  privacyMount: form.id === 'hero-orcamento' ? document.querySelector('#places-privacy-note') : null,
  fields: ['origem','destino'].map(name => {
    const input = form.querySelector(`[name="${name}"]`);
    const anchor = input.closest('.v04-control,.field');
    anchor.classList.add('v2-address-anchor');
    const mount = document.createElement('span');
    mount.className = 'mops-places-mount';
    anchor.append(mount);
    return { input, mount };
  })
}));
let generation = 0;
let disposers = [];
async function refresh() {
  const version = ++generation;
  disposers.forEach(dispose => dispose());
  disposers = [];
  const locale = document.documentElement.lang;
  const next = await Promise.all(groups.map(({fields,privacyMount}) => enhancePlacesFields(fields, {
    locale,
    privacyMount,
    onSelect() {
      document.querySelector('.form-status').replaceChildren();
    }
  })));
  if (version !== generation) next.forEach(dispose => dispose());
  else {
    disposers = next;
    groups.forEach(({privacyMount}) => {
      if (privacyMount) privacyMount.hidden = !privacyMount.querySelector('.mops-places-privacy');
    });
  }
}
new MutationObserver(refresh).observe(document.documentElement, {
  attributes: true, attributeFilter: ['lang']
});
refresh();
