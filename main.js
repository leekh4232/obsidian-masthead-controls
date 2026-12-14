'use strict';

const { FuzzySuggestModal, MarkdownView, Menu, Notice, Platform, Plugin, getLanguage, setTooltip } = require('obsidian');

const STORAGE_KEY = 'masthead-controls';
const TOGGLE_COMMAND = 'theme:toggle-light-dark';
const WIDTHS = ['narrow', 'default', 'wide', 'full'];
// The properties Obsidian Publish also uses for the image of a note
const COVER_PROPERTIES = ['image', 'cover'];
const IMAGE_EXTENSIONS = ['avif', 'bmp', 'gif', 'jpeg', 'jpg', 'png', 'svg', 'webp'];
const isImage = (file) => IMAGE_EXTENSIONS.includes(file.extension.toLowerCase());
const ZOOM = { min: 80, max: 160, step: 10, original: 100 };

const TEXT = {
  en: {
    narrow: 'Narrow',
    default: 'Default',
    wide: 'Wide',
    full: 'Full width',
    width: 'Note width',
    smaller: 'Decrease text size',
    original: 'Original text size',
    originalShort: 'Reset',
    larger: 'Increase text size',
    toggle: 'Toggle light or dark mode',
    controls: 'Reading controls',
    chooseCover: 'Choose cover image',
    searchImages: 'Search images in this vault…',
    unavailable: 'Change light or dark mode in Settings → Appearance.',
  },
  ko: {
    narrow: '좁게',
    default: '기본',
    wide: '넓게',
    full: '화면 가득',
    width: '본문 넓이',
    smaller: '글자 작게',
    original: '글자 원래 크기',
    originalShort: '원본',
    larger: '글자 크게',
    toggle: '라이트/다크 전환',
    controls: '읽기 화면 조절',
    chooseCover: '표지 이미지 고르기',
    searchImages: '보관함의 이미지 검색…',
    unavailable: '라이트/다크는 설정 → 모양에서 바꿔 주세요.',
  },
};

class CoverModal extends FuzzySuggestModal {
  constructor(app, note, text) {
    super(app);
    this.note = note;
    this.setPlaceholder(text.searchImages);
  }

  getItems() {
    return this.app.vault.getFiles().filter(isImage);
  }

  getItemText(image) {
    return image.path;
  }

  onChooseItem(image) {
    this.app.fileManager.processFrontMatter(this.note, (frontmatter) => {
      frontmatter.image = image.path;
    });
  }
}

module.exports = class MastheadControlsPlugin extends Plugin {
  onload() {
    this.text = TEXT[getLanguage()] ?? TEXT.en;
    this.controls = new Map();
    this.loadPreferences();
    this.addCommands();

    this.app.workspace.onLayoutReady(() => {
      this.lastDark = this.isDark();
      this.registerEvent(this.app.workspace.on('layout-change', () => this.update()));
      this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.update()));
      this.registerEvent(this.app.workspace.on('css-change', () => this.onCssChange()));
      this.registerEvent(this.app.workspace.on('file-open', () => this.updateCovers()));
      this.registerEvent(this.app.metadataCache.on('changed', () => this.updateCovers()));
      // Images can be indexed after the note that uses them
      this.registerEvent(this.app.metadataCache.on('resolved', () => this.updateCovers()));
      this.update();
      this.restoreMode();
    });
  }

  onunload() {
    for (const [view, { group }] of this.controls) {
      group.remove();
      this.clearStyles(view);
    }
    this.controls.clear();
    // Without the plugin the app alone decides the mode
    this.preferences.dark = null;
    this.savePreferences();
  }

  // Preferences are kept per device and vault, outside of the synced vault files

  loadPreferences() {
    const saved = this.app.loadLocalStorage(STORAGE_KEY) ?? {};
    this.preferences = {
      width: WIDTHS.includes(saved.width) ? saved.width : 'default',
      zoom: saved.zoom >= ZOOM.min && saved.zoom <= ZOOM.max ? saved.zoom : ZOOM.original,
      dark: typeof saved.dark === 'boolean' ? saved.dark : null,
    };
  }

  savePreferences() {
    this.app.saveLocalStorage(STORAGE_KEY, this.preferences);
  }

  addCommands() {
    const { text } = this;
    for (const width of WIDTHS) {
      this.addCommand({
        id: `width-${width}`,
        name: `${text.width}: ${text[width]}`,
        callback: () => this.setWidth(width),
      });
    }
    this.addCommand({ id: 'text-smaller', name: text.smaller, callback: () => this.changeZoom(-ZOOM.step) });
    this.addCommand({ id: 'text-original', name: text.original, callback: () => this.setZoom(ZOOM.original) });
    this.addCommand({ id: 'text-larger', name: text.larger, callback: () => this.changeZoom(ZOOM.step) });
    this.addCommand({ id: 'toggle-mode', name: text.toggle, callback: () => this.toggleMode() });
    this.addCommand({
      id: 'choose-cover',
      name: text.chooseCover,
      checkCallback: (checking) => {
        const note = this.app.workspace.getActiveViewOfType(MarkdownView)?.file;
        if (note && !checking) new CoverModal(this.app, note, text).open();
        return Boolean(note);
      },
    });
  }

  setWidth(width) {
    this.preferences.width = width;
    this.savePreferences();
    this.applyToAll();
  }

  nextWidth() {
    this.setWidth(WIDTHS[(WIDTHS.indexOf(this.preferences.width) + 1) % WIDTHS.length]);
  }

  changeZoom(step) {
    this.setZoom(Math.min(ZOOM.max, Math.max(ZOOM.min, this.preferences.zoom + step)));
  }

  setZoom(zoom) {
    if (zoom === this.preferences.zoom) return;
    this.preferences.zoom = zoom;
    this.savePreferences();
    this.applyToAll();
  }

  // Light and dark mode

  isDark() {
    return document.body.hasClass('theme-dark');
  }

  toggleMode() {
    this.preferences.dark = !this.isDark();
    this.savePreferences();
    // The public API cannot change the mode, so this runs the app's own command
    if (!this.app.commands?.executeCommandById?.(TOGGLE_COMMAND)) {
      this.preferences.dark = null;
      this.savePreferences();
      new Notice(this.text.unavailable);
    }
  }

  /** With the "Adapt to system" setting, the app forgets a toggled mode on restart. */
  restoreMode() {
    const { dark } = this.preferences;
    if (dark !== null && dark !== this.isDark()) this.toggleMode();
  }

  onCssChange() {
    // A different theme can define the table text differently
    this.controls.forEach((_, view) => this.applyStyles(view));

    const dark = this.isDark();
    if (dark === this.lastDark) return;
    this.lastDark = dark;
    // Changed in the settings or by the system: stop restoring the earlier choice
    if (this.preferences.dark !== null && this.preferences.dark !== dark) {
      this.preferences.dark = null;
      this.savePreferences();
    }
  }

  // Notes

  update() {
    const views = new Set(
      this.app.workspace
        .getLeavesOfType('markdown')
        .map((leaf) => leaf.view)
        .filter((view) => view instanceof MarkdownView),
    );
    for (const view of this.controls.keys()) {
      if (!views.has(view)) this.controls.delete(view);
    }
    for (const view of views) {
      if (this.controls.has(view)) continue;
      const controls = this.createControls(view);
      this.controls.set(view, controls);
      this.updateButtons(controls);
      this.applyStyles(view);
    }
    this.updateCovers();
  }

  applyToAll() {
    this.controls.forEach((controls, view) => {
      this.updateButtons(controls);
      this.applyStyles(view);
    });
  }

  applyStyles(view) {
    const { width, zoom } = this.preferences;
    view.containerEl.addClass('masthead-controls-view');
    view.contentEl.toggleClass('masthead-controls-zoomed', zoom !== ZOOM.original);
    // Table text in em follows the note by itself, a fixed size does not
    const tableSize = view.containerEl.win.getComputedStyle(view.containerEl).getPropertyValue('--table-text-size');
    view.contentEl.toggleClass('masthead-controls-table', zoom !== ZOOM.original && /\dpx/.test(tableSize));
    view.contentEl.setCssProps({ '--masthead-controls-zoom': zoom === ZOOM.original ? '' : String(zoom / 100) });
    for (const name of WIDTHS) {
      view.contentEl.toggleClass(`masthead-controls-${name}`, name === width && name !== 'default');
    }
    this.remeasure(view);
  }

  clearStyles(view) {
    view.containerEl.removeClass('masthead-controls-view');
    view.contentEl.removeClass('masthead-controls-zoomed', 'masthead-controls-table', ...WIDTHS.map((name) => `masthead-controls-${name}`));
    view.contentEl.setCssProps({ '--masthead-controls-zoom': '' });
    this.setCover(view, '');
    this.remeasure(view);
  }

  // Cover: the image property of a note behind its title, in reading view

  updateCovers() {
    this.controls.forEach((_, view) => {
      if (this.setCover(view, this.findCover(view.file))) this.remeasure(view);
    });
  }

  findCover(file) {
    const frontmatter = file && this.app.metadataCache.getFileCache(file)?.frontmatter;
    if (!frontmatter) return '';
    for (const name of COVER_PROPERTIES) {
      const value = frontmatter[name]?.path ?? frontmatter[name];
      if (typeof value !== 'string') continue;
      // A path, [[link]] or ![[link|alias]] inside the vault. Web addresses are not loaded
      const link = value.trim().replace(/^!?\[\[([^\]|#]+).*\]\]$/, '$1').replace(/^\//, '');
      const image = this.app.metadataCache.getFirstLinkpathDest(link, file.path);
      if (image && isImage(image)) {
        return `url("${this.app.vault.getResourcePath(image)}")`;
      }
    }
    return '';
  }

  /** Returns whether the cover changed. */
  setCover(view, cover) {
    const { contentEl } = view;
    if (contentEl.style.getPropertyValue('--masthead-controls-cover') === cover) return false;
    contentEl.toggleClass('masthead-controls-cover', cover !== '');
    contentEl.setCssProps({ '--masthead-controls-cover': cover });
    return true;
  }

  /** The editor and the reading view cache line and section heights. */
  remeasure(view) {
    view.editor?.refresh();
    view.onResize();
  }

  // Buttons

  createControls(view) {
    const { text } = this;
    if (Platform.isPhone) {
      const menu = view.addAction('lucide-a-large-small', text.controls, () => this.openMenu(menu));
      return { group: menu };
    }

    const width = view.addAction('lucide-move-horizontal', text.width, () => this.nextWidth());
    const smaller = view.addAction('lucide-minus', text.smaller, () => this.changeZoom(-ZOOM.step));
    const original = view.addAction('', text.original, () => this.setZoom(ZOOM.original));
    const larger = view.addAction('lucide-plus', text.larger, () => this.changeZoom(ZOOM.step));
    const mode = view.addAction('lucide-contrast', text.toggle, () => this.toggleMode());
    original.addClass('masthead-controls-original');
    original.setText(text.originalShort);
    smaller.addClass('masthead-controls-separated');
    mode.addClass('masthead-controls-separated');

    const group = width.parentElement.createDiv({
      cls: 'masthead-controls',
      attr: { role: 'group', 'aria-label': text.controls },
      prepend: true,
    });
    group.append(width, smaller, original, larger, mode);
    return { group, width, smaller, original, larger };
  }

  updateButtons({ width, smaller, original, larger }) {
    if (!width) return;
    const { text, preferences } = this;
    setTooltip(width, `${text.width}: ${text[preferences.width]}`);
    setTooltip(original, `${text.original} (${preferences.zoom}%)`);
    smaller.setAttr('aria-disabled', String(preferences.zoom <= ZOOM.min));
    larger.setAttr('aria-disabled', String(preferences.zoom >= ZOOM.max));
    original.toggleClass('masthead-controls-changed', preferences.zoom !== ZOOM.original);
  }

  /** Phones have no room for five buttons, so one button opens all controls. */
  openMenu(button) {
    const { text, preferences } = this;
    const menu = new Menu();
    const add = (title, icon, action) =>
      menu.addItem((item) => item.setTitle(title).setIcon(icon).onClick(action));

    for (const width of WIDTHS) {
      menu.addItem((item) =>
        item
          .setTitle(`${text.width}: ${text[width]}`)
          .setChecked(width === preferences.width)
          .onClick(() => this.setWidth(width)),
      );
    }
    menu.addSeparator();
    add(text.smaller, 'lucide-minus', () => this.changeZoom(-ZOOM.step));
    add(`${text.original} (${preferences.zoom}%)`, 'lucide-rotate-ccw', () => this.setZoom(ZOOM.original));
    add(text.larger, 'lucide-plus', () => this.changeZoom(ZOOM.step));
    menu.addSeparator();
    add(text.toggle, 'lucide-contrast', () => this.toggleMode());

    const { left, bottom } = button.getBoundingClientRect();
    menu.showAtPosition({ x: left, y: bottom + 4 }, button.ownerDocument);
  }
};
