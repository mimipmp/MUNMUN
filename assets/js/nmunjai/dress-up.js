import { wardrobe, categories } from './catalog.js';
import { createDefaultOutfit, getOutfitLayers, selectStyle, selectColor } from './outfit.js';
import { translations } from '../content.js';
import { getExportOptions, renderOutfitBlob, downloadBlob } from './export.js';

const swatches = { black:'#151313', brown:'#584034', lightbrown:'#a77d5f', blond:'#d5c596', red:'#ad503d', pink:'#ed91b1', mint:'#92b7a1', cream:'#f3db9f' };
const svgNS = 'http://www.w3.org/2000/svg';

/** Initialize once; controls always describe either the pending or committed complete look. */
export function initDressUp(root) {
  const byId = id => root.getElementById(id);
  const form = byId('dress-up-form');
  const stage = byId('mascot-stage');
  const editor = byId('munjai-editor');
  const customize = byId('customize-munjai');
  const status = byId('outfit-status');
  const finish = byId('download-munjai');
  let committed = createDefaultOutfit();
  let pending = createDefaultOutfit();
  let request = 0;
  let ready = false;
  let loading = false;
  let exporting = false;
  let statusKey = 'munjai.loading';
  let statusCategory = null;
  let exportStatusKey = null;
  const exportPanel = byId('munjai-export');
  const categoryControls = root.querySelector('.category-controls');
  const copy = () => translations[root.documentElement.lang === 'th' ? 'th' : 'en'];
  const text = (key, values={}) => copy()[key].replace(/\{(\w+)\}/g, (_, token) => values[token] ?? '');
  const choiceName = choice => copy()[`munjai.style.${choice.style}`] + (choice.color ? ` ${copy()[`munjai.color.${choice.color}`]}` : '');
  const labels = () => Object.fromEntries(categories.map(category => [category,choiceName(committed[category])]));

  function localize() {
    form.querySelectorAll('[data-choice-key]').forEach(node => { node.textContent = text(node.dataset.choiceKey); });
    stage.setAttribute('aria-label', text('munjai.outfitDescription', labels()));
    const choice = statusCategory ? committed[statusCategory] : null;
    status.textContent = text(statusKey, choice ? {category:text(`munjai.${statusCategory}`),style:text(`munjai.style.${choice.style}`),color:choice.color ? text(`munjai.color.${choice.color}`) : ''} : {});
    byId('export-status').textContent = exportStatusKey ? text(exportStatusKey) : '';
  }

  function syncControls() {
    for (const category of categories) {
      const choice = pending[category];
      const style = wardrobe[category].find(item => item.id === choice.style);
      form.querySelectorAll(`input[name="${category}-style"]`).forEach(input => { input.checked = input.value === choice.style; });
      form.querySelectorAll(`input[name="${category}-color"]`).forEach(input => {
        input.checked = input.value === choice.color;
        input.parentElement.hidden = !style.variants.some(v => v.color === input.value);
      });
      form.querySelector(`[data-colors-fieldset="${category}"]`).hidden = style.variants.length === 0;
    }
    root.querySelectorAll('.wardrobe-panel button, .wardrobe-panel input').forEach(control => { control.disabled = exporting; });
    finish.disabled = !ready || loading || exporting;
    byId('export-munjai').disabled = !ready || loading || exporting;
    stage.setAttribute('aria-busy', String(loading));
  }

  function makeOption(category, kind, id, key, art) {
    const wrapper = root.createElement('div'); wrapper.className = kind === 'style' ? 'wardrobe-option' : 'color-option';
    const input = root.createElement('input');
    input.type='radio'; input.name=`${category}-${kind}`; input.value=id; input.id=`wardrobe-${category}-${kind}-${id}`;
    input.dataset.category=category; input.dataset.kind=kind;
    const label=root.createElement('label'); label.htmlFor=input.id;
    const name=root.createElement('span'); name.dataset.choiceKey=key;
    label.append(art,name); wrapper.append(input,label);
    return wrapper;
  }

  for (const category of categories) {
    const styles = form.querySelector(`[data-styles="${category}"]`);
    const colors = form.querySelector(`[data-colors="${category}"]`);
    for (const style of wardrobe[category]) {
      let art;
      if (style.thumbnailSrc) {
        art=root.createElementNS(svgNS,'svg'); art.classList.add('element-art'); art.dataset.elementThumbnail=''; art.setAttribute('aria-hidden','true');
        const r=style.thumbnailViewBox; art.setAttribute('viewBox',`${r.x} ${r.y} ${r.width} ${r.height}`);
        const image=root.createElementNS(svgNS,'image'); image.setAttribute('href',`/${style.thumbnailSrc}`);
        image.setAttribute('width',category==='hair'?'2048':'794'); image.setAttribute('height',category==='hair'?'2048':'776');
        art.append(image);
      } else {
        art=root.createElement('span'); art.className='none-art'; art.textContent='∅'; art.setAttribute('aria-hidden','true');
      }
      styles.append(makeOption(category,'style',style.id,style.labelKey,art));
    }
    const ids = [...new Set(wardrobe[category].flatMap(style => style.variants.map(v => v.color)))];
    for (const id of ids) {
      const chip=root.createElement('span'); chip.className='color-chip'; chip.style.setProperty('--swatch',swatches[id]); chip.setAttribute('aria-hidden','true');
      colors.append(makeOption(category,'color',id,`munjai.color.${id}`,chip));
    }
  }

  async function showOutfit(outfit, successKey, category=null) {
    const token=++request;
    pending=outfit; loading=true; statusKey='munjai.loading'; statusCategory=null;
    syncControls(); localize();
    try {
      const images=await Promise.all(getOutfitLayers(outfit).map(async layer => {
        const image=root.createElement('img'); image.alt=''; image.setAttribute('aria-hidden','true'); image.dataset.layer=layer.slot;
        image.style.left=`${layer.x/wardrobe.canvas.width*100}%`; image.style.top=`${layer.y/wardrobe.canvas.height*100}%`;
        image.style.width=`${layer.width/wardrobe.canvas.width*100}%`; image.style.height=`${layer.height/wardrobe.canvas.height*100}%`;
        image.src=`/${layer.src}`; await image.decode(); return image;
      }));
      if(token!==request)return;
      committed=outfit; pending=outfit; ready=true;
      stage.replaceChildren(...images); stage.hidden=false; form.hidden=false; customize.hidden=false;
      statusKey=successKey; statusCategory=category;
    } catch {
      if(token!==request)return;
      pending=committed; statusKey=ready?'munjai.failed':'munjai.initialFailed'; statusCategory=null;
    } finally {
      if(token===request){loading=false;syncControls();localize();}
    }
  }

  customize.addEventListener('click', () => {
    editor.hidden=false; customize.setAttribute('aria-expanded','true'); byId('munjai-editor-title').focus();
  });
  root.querySelectorAll('[data-category-trigger]').forEach(button => button.addEventListener('click', () => {
    if(exporting)return;
    root.querySelectorAll('[data-category-trigger]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
    root.querySelectorAll('[data-category-panel]').forEach(panel=>{panel.hidden=panel.dataset.categoryPanel!==button.dataset.categoryTrigger;});
  }));
  form.addEventListener('submit', event=>event.preventDefault());
  form.addEventListener('change', event=>{
    const input=event.target;
    if(exporting || input.type!=='radio' || !categories.includes(input.dataset.category))return;
    const category=input.dataset.category;
    const next=input.dataset.kind==='style'?selectStyle(pending,category,input.value):selectColor(pending,category,input.value);
    void showOutfit(next,next[category].style==='none'?'munjai.changedNone':'munjai.changed',category);
  });
  byId('reset-outfit').addEventListener('click',()=>{if(!exporting)void showOutfit(createDefaultOutfit(),'munjai.resetStatus');});
  finish.addEventListener('click', () => {
    if (!ready || loading || exporting) return;
    exportPanel.hidden = false; form.hidden = true; categoryControls.hidden = true;
    finish.setAttribute('aria-expanded', 'true');
    byId('munjai-export-title').focus();
  });
  byId('back-to-styling').addEventListener('click', () => {
    if (exporting) return;
    exportPanel.hidden = true; form.hidden = false; categoryControls.hidden = false;
    finish.setAttribute('aria-expanded', 'false'); finish.focus();
  });
  byId('export-munjai').addEventListener('click', async () => {
    if (!ready || loading || exporting) return;
    const format = exportPanel.querySelector('input:checked').value;
    exporting = true; exportStatusKey = 'munjai.download.busy'; syncControls(); localize();
    try {
      const blob = await renderOutfitBlob(committed, format, root);
      downloadBlob(blob, getExportOptions(format).filename, root);
      exportStatusKey = 'munjai.download.started';
    } catch {
      exportStatusKey = 'munjai.download.failed';
    } finally {
      exporting = false; syncControls(); localize();
    }
  });
  root.addEventListener('freshher:languagechange',localize);
  syncControls(); localize();
  void showOutfit(committed,'munjai.ready');
}
