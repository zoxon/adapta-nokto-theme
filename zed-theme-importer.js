#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Official Zed Theme Importer - Node.js Port
 * Based on https://github.com/zed-industries/zed/tree/main/crates/theme_importer
 */

/**
 * Zed syntax tokens with their VS Code scope mappings
 */
const ZED_SYNTAX_TOKENS = {
  attribute: ['entity.other.attribute-name'],
  boolean: ['constant.language'],
  comment: ['comment'],
  comment_doc: ['comment.block.documentation'],
  constant: ['constant', 'constant.language', 'constant.character'],
  constructor: ['entity.name.tag', 'entity.name.function.definition.special.constructor'],
  embedded: ['meta.embedded'],
  emphasis: ['markup.italic'],
  emphasis_strong: ['markup.bold', 'markup.italic markup.bold', 'markup.bold markup.italic'],
  enum: ['support.type.enum'],
  function: ['entity.function', 'entity.name.function', 'variable.function'],
  hint: [],
  keyword: [
    'keyword', 'keyword.other.fn.rust', 'keyword.control', 'keyword.control.fun',
    'keyword.control.class', 'punctuation.accessor', 'entity.name.tag'
  ],
  label: ['label', 'entity.name', 'entity.name.import', 'entity.name.package'],
  link_text: ['markup.underline.link', 'string.other.link'],
  link_uri: ['markup.underline.link', 'string.other.link'],
  number: ['constant.numeric', 'number'],
  operator: ['operator', 'keyword.operator'],
  predictive: [],
  preproc: ['preproc', 'meta.preprocessor', 'punctuation.definition.preprocessor'],
  primary: [],
  property: [
    'variable.member', 'support.type.property-name', 'variable.object.property', 'variable.other.field'
  ],
  punctuation: [
    'punctuation', 'punctuation.section', 'punctuation.accessor', 'punctuation.separator',
    'punctuation.definition.tag'
  ],
  punctuation_bracket: [
    'punctuation.bracket', 'punctuation.definition.tag.begin', 'punctuation.definition.tag.end'
  ],
  punctuation_delimiter: [
    'punctuation.delimiter', 'punctuation.separator', 'punctuation.terminator'
  ],
  punctuation_list_marker: ['markup.list punctuation.definition.list.begin'],
  punctuation_special: ['punctuation.special'],
  string: ['string'],
  string_escape: ['string.escape', 'constant.character', 'constant.other'],
  string_regex: ['string.regex'],
  string_special: ['string.special', 'constant.other.symbol'],
  string_special_symbol: ['string.special.symbol', 'constant.other.symbol'],
  tag: ['tag', 'entity.name.tag', 'meta.tag.sgml'],
  text_literal: ['text.literal', 'string'],
  title: ['title', 'entity.name'],
  type: [
    'entity.name.type', 'entity.name.type.primitive', 'entity.name.type.numeric',
    'keyword.type', 'support.type', 'support.type.primitive', 'support.class'
  ],
  variable: [
    'variable', 'variable.language', 'variable.member', 'variable.parameter',
    'variable.parameter.function-call'
  ],
  variable_special: [
    'variable.special', 'variable.member', 'variable.annotation', 'variable.language'
  ],
  variant: ['variant']
};

class ZedThemeImporter {
  constructor() {
    // VS Code to Zed color mappings (from official converter)
    this.colorMappings = {
      // Borders
      'panel.border': 'border',
      'focusBorder': 'border.focused',
      'selection.background': 'border.selected',
      'widget.border': 'border.variant',
      'contrastBorder': 'border.transparent',
      'contrastActiveBorder': 'border.disabled',

      // Surfaces
      'dropdown.background': 'elevated_surface.background',
      'panel.background': 'surface.background',
      'editor.background': 'background',

      // Elements
      'button.background': 'element.background',
      'list.hoverBackground': 'element.hover',
      'list.activeSelectionBackground': 'element.selected',
      'list.dropBackground': 'drop_target.background',
      'list.inactiveSelectionBackground': 'ghost_element.selected',

      // Text
      'foreground': 'text',
      'tab.inactiveForeground': 'text.muted',
      'input.placeholderForeground': 'text.placeholder',
      'disabledForeground': 'text.disabled',
      'textLink.activeForeground': 'text.accent',

      // Icons (use different VS Code keys to avoid conflicts)
      'symbolIcon.colorForeground': 'icon.accent',

      // UI Components
      'statusBar.background': 'status_bar.background',
      'titleBar.activeBackground': 'title_bar.background',
      'titleBar.inactiveBackground': 'title_bar.inactive_background',
      'breadcrumb.background': 'toolbar.background',
      'editorGroupHeader.tabsBackground': 'tab_bar.background',
      'tab.inactiveBackground': 'tab.inactive_background',
      'tab.activeBackground': 'tab.active_background',
      'editor.findMatchBackground': 'search.match_background',
      'panel.background': 'panel.background',
      'editorGroup.border': 'pane.group_border',

      // Scrollbar
      'scrollbarSlider.background': 'scrollbar.thumb.background',
      'scrollbarSlider.hoverBackground': 'scrollbar.thumb.hover_background',
      'scrollbarSlider.activeBackground': 'scrollbar.thumb.active_background',
      'scrollbar.shadow': 'scrollbar.thumb.border',
      'sideBar.background': 'scrollbar.track.background',
      'editorOverviewRuler.border': 'scrollbar.track.border',

      // Minimap
      'minimapSlider.background': 'minimap.thumb.background',
      'minimapSlider.hoverBackground': 'minimap.thumb.hover_background',
      'minimapSlider.activeBackground': 'minimap.thumb.active_background',

      // Editor
      'editor.foreground': 'editor.foreground',
      'editor.background': 'editor.background',
      'editorGutter.background': 'editor.gutter.background',
      'editor.lineHighlightBackground': 'editor.active_line.background',
      'editorLineNumber.foreground': 'editor.line_number',
      'editorLineNumber.activeForeground': 'editor.active_line_number',
      'editorRuler.foreground': 'editor.wrap_guide',
      'editorIndentGuide.activeBackground': 'editor.active_wrap_guide',
      'editorBracketMatch.background': 'editor.document_highlight.bracket_background',

      // Terminal
      'terminal.background': 'terminal.background',
      'terminal.foreground': 'terminal.foreground',
      'terminal.ansiBlack': 'terminal.ansi.black',
      'terminal.ansiBrightBlack': 'terminal.ansi.bright_black',
      'terminal.ansiRed': 'terminal.ansi.red',
      'terminal.ansiBrightRed': 'terminal.ansi.bright_red',
      'terminal.ansiGreen': 'terminal.ansi.green',
      'terminal.ansiBrightGreen': 'terminal.ansi.bright_green',
      'terminal.ansiYellow': 'terminal.ansi.yellow',
      'terminal.ansiBrightYellow': 'terminal.ansi.bright_yellow',
      'terminal.ansiBlue': 'terminal.ansi.blue',
      'terminal.ansiBrightBlue': 'terminal.ansi.bright_blue',
      'terminal.ansiMagenta': 'terminal.ansi.magenta',
      'terminal.ansiBrightMagenta': 'terminal.ansi.bright_magenta',
      'terminal.ansiCyan': 'terminal.ansi.cyan',
      'terminal.ansiBrightCyan': 'terminal.ansi.bright_cyan',
      'terminal.ansiWhite': 'terminal.ansi.white',
      'terminal.ansiBrightWhite': 'terminal.ansi.bright_white',

      // Links
      'textLink.activeForeground': 'link_text.hover'
    };
  }

  /**
   * Convert VS Code theme to Zed format
   */
  convert(vscodeTheme, themeName, author = 'Converted Theme') {
    const appearance = this.detectAppearance(vscodeTheme);

    return {
      "$schema": "https://zed.dev/schema/themes/v0.2.0.json",
      "name": themeName,
      "author": author,
      "themes": [{
        "name": themeName,
        "appearance": appearance,
        "style": {
          ...this.convertStatusColors(vscodeTheme.colors),
          ...this.convertThemeColors(vscodeTheme.colors),
          players: this.generatePlayerColors(vscodeTheme.colors, appearance),
          syntax: this.convertSyntaxTheme(vscodeTheme.tokenColors || [])
        }
      }]
    };
  }

  /**
   * Detect theme appearance
   */
  detectAppearance(vscodeTheme) {
    if (vscodeTheme.type === 'light') return 'light';
    if (vscodeTheme.type === 'dark') return 'dark';

    // Fallback detection based on background color
    const bgColor = vscodeTheme.colors?.['editor.background'];
    if (bgColor) {
      const hex = bgColor.replace('#', '');
      const rgb = parseInt(hex.slice(0, 6), 16);
      const brightness = ((rgb >> 16) & 0xff) * 0.299 + ((rgb >> 8) & 0xff) * 0.587 + (rgb & 0xff) * 0.114;
      return brightness < 128 ? 'dark' : 'light';
    }

    return 'dark'; // default
  }

  /**
   * Convert status colors (based on official converter)
   */
  convertStatusColors(vscodeColors) {
    const statusColors = {};

    // Map specific status colors
    if (vscodeColors['gitDecoration.conflictingResourceForeground']) {
      statusColors.conflict = vscodeColors['gitDecoration.conflictingResourceForeground'];
    }
    if (vscodeColors['editorGutter.addedBackground']) {
      statusColors.created = vscodeColors['editorGutter.addedBackground'];
    }
    if (vscodeColors['editorGutter.deletedBackground']) {
      statusColors.deleted = vscodeColors['editorGutter.deletedBackground'];
    }
    if (vscodeColors['editorError.foreground']) {
      statusColors.error = vscodeColors['editorError.foreground'];
    }
    if (vscodeColors['editorError.background']) {
      statusColors.error_background = vscodeColors['editorError.background'];
    }
    if (vscodeColors['editorError.border']) {
      statusColors.error_border = vscodeColors['editorError.border'];
    }
    if (vscodeColors['tab.inactiveForeground']) {
      statusColors.hidden = vscodeColors['tab.inactiveForeground'];
    }
    if (vscodeColors['editorInfo.foreground']) {
      statusColors.info = vscodeColors['editorInfo.foreground'];
    }
    if (vscodeColors['editorInfo.background']) {
      statusColors.info_background = vscodeColors['editorInfo.background'];
    }
    if (vscodeColors['editorInfo.border']) {
      statusColors.info_border = vscodeColors['editorInfo.border'];
    }
    if (vscodeColors['editorGutter.modifiedBackground']) {
      statusColors.modified = vscodeColors['editorGutter.modifiedBackground'];
    }
    if (vscodeColors['editorWarning.foreground']) {
      statusColors.warning = vscodeColors['editorWarning.foreground'];
    }
    if (vscodeColors['editorWarning.background']) {
      statusColors.warning_background = vscodeColors['editorWarning.background'];
    }
    if (vscodeColors['editorWarning.border']) {
      statusColors.warning_border = vscodeColors['editorWarning.border'];
    }

    return statusColors;
  }

  /**
   * Convert theme colors (based on official converter)
   */
  convertThemeColors(vscodeColors) {
    const colors = {};

    // Apply color mappings
    for (const [vscodeKey, zedKey] of Object.entries(this.colorMappings)) {
      if (vscodeColors[vscodeKey]) {
        this.setNestedProperty(colors, zedKey, vscodeColors[vscodeKey]);
      }
    }

    return colors;
  }

  /**
   * Generate player colors (multi-cursor)
   */
  generatePlayerColors(vscodeColors, appearance) {
    const isDark = appearance === 'dark';

    // Default player colors based on appearance
    const defaultColors = isDark ? [
      '#74ade8ff', '#be5046ff', '#bf956aff', '#b477cfff',
      '#6eb4bfff', '#d07277ff', '#dec184ff', '#a1c181ff'
    ] : [
      '#5c78e2ff', '#984ea5ff', '#ad6e26ff', '#a349abff',
      '#3a82b7ff', '#d36151ff', '#a48819ff', '#669f59ff'
    ];

    // Try to extract colors from theme
    const themeColors = [
      vscodeColors['textLink.activeForeground'],
      vscodeColors['editorError.foreground'],
      vscodeColors['editorWarning.foreground'],
      vscodeColors['terminal.ansiBlue'],
      vscodeColors['terminal.ansiCyan'],
      vscodeColors['terminal.ansiRed'],
      vscodeColors['terminal.ansiYellow'],
      vscodeColors['terminal.ansiGreen']
    ];

    const players = [];
    for (let i = 0; i < 8; i++) {
      const color = themeColors[i] || defaultColors[i];
      const normalizedColor = this.normalizeColor(color);

      players.push({
        cursor: normalizedColor,
        background: normalizedColor,
        selection: this.addAlpha(normalizedColor, '3d')
      });
    }

    return players;
  }

  /**
   * Convert syntax theme (based on official converter with ranking)
   */
  convertSyntaxTheme(tokenColors) {
    const syntax = {};

    for (const [zedToken, vscodeScopes] of Object.entries(ZED_SYNTAX_TOKENS)) {
      const bestMatch = this.findBestTokenColorMatch(tokenColors, vscodeScopes);

      if (bestMatch) {
        const style = {};

        if (bestMatch.settings.foreground) {
          style.color = bestMatch.settings.foreground;
        }
        if (bestMatch.settings.background) {
          style.background_color = bestMatch.settings.background;
        }
        if (bestMatch.settings.fontStyle) {
          const fontStyle = bestMatch.settings.fontStyle;
          if (fontStyle.includes('italic')) {
            style.font_style = 'italic';
          }
          if (fontStyle.includes('bold')) {
            style.font_weight = 700;
          }
        }

        // Set null for missing properties (Zed format requirement)
        if (!style.font_style) style.font_style = null;
        if (!style.font_weight) style.font_weight = null;

        if (Object.keys(style).length > 2) { // More than just nulls
          syntax[zedToken] = style;
        }
      }
    }

    return syntax;
  }

  /**
   * Find best matching token color with ranking (from official converter)
   */
  findBestTokenColorMatch(tokenColors, scopesToMatch) {
    let bestMatch = null;
    let bestRank = 0;

    for (const tokenColor of tokenColors) {
      if (!tokenColor.settings?.foreground) continue;

      const rank = this.rankTokenMatch(tokenColor, scopesToMatch);
      if (rank > bestRank) {
        bestRank = rank;
        bestMatch = tokenColor;
      }
    }

    return bestMatch;
  }

  /**
   * Rank token match (from official converter logic)
   */
  rankTokenMatch(tokenColor, scopesToMatch) {
    if (!tokenColor.scope) return 0;

    const candidateScopes = Array.isArray(tokenColor.scope) ?
      tokenColor.scope : [tokenColor.scope];

    let matches = 0;
    const numberOfScopesToMatch = scopesToMatch.length;

    for (let i = 0; i < scopesToMatch.length; i++) {
      const scope = scopesToMatch[i];
      const weight = numberOfScopesToMatch - i; // Higher weight for earlier scopes

      if (candidateScopes.some(candidate =>
          candidate === scope ||
          candidate.includes(scope) ||
          scope.includes(candidate))) {
        matches += 1 + weight;
      }
    }

    return matches;
  }

  /**
   * Normalize color to 8-digit hex format
   */
  normalizeColor(color) {
    if (!color) return null;

    color = color.replace('#', '');

    if (color.length === 3) {
      color = color.split('').map(c => c + c).join('');
    }
    if (color.length === 6) {
      color += 'ff';
    }

    return '#' + color;
  }

  /**
   * Add alpha channel to color
   */
  addAlpha(color, alpha) {
    if (!color) return null;
    const normalized = this.normalizeColor(color);
    return normalized.slice(0, 7) + alpha;
  }

  /**
   * Set nested property using dot notation
   */
  setNestedProperty(obj, path, value) {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];

      // If the current property doesn't exist or is not an object, create an empty object
      if (!current[key] || typeof current[key] !== 'object') {
        current[key] = {};
      }

      current = current[key];
    }

    // Set the final property
    const lastKey = keys[keys.length - 1];
    current[lastKey] = value;
  }

  /**
   * Convert file
   */
  async convertFile(inputPath, outputPath, themeName, author = 'Converted Theme') {
    try {
      const vscodeTheme = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
      const finalThemeName = themeName || path.basename(inputPath, '.json');

      const zedTheme = this.convert(vscodeTheme, finalThemeName, author);

      fs.writeFileSync(outputPath, JSON.stringify(zedTheme, null, 2));
      console.log(`✅ Successfully converted theme: ${outputPath}`);

    } catch (error) {
      console.error('❌ Error converting theme:', error.message);
      throw error;
    }
  }
}

// CLI interface
function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log(`
🎨 Official Zed Theme Importer - Node.js Port

Usage: node zed-theme-importer.js <input-file> <output-file> [theme-name] [author]

Arguments:
  input-file   Path to VS Code theme JSON file
  output-file  Path for output Zed theme file
  theme-name   Name for the converted theme (optional)
  author      Author name (optional)

Examples:
  node zed-theme-importer.js theme.json zed-theme.json
  node zed-theme-importer.js dark-theme.json zed-dark.json "My Dark Theme" "Author"
    `);
    process.exit(1);
  }

  const [inputFile, outputFile, themeName, author] = args;
  const importer = new ZedThemeImporter();

  try {
    importer.convertFile(inputFile, outputFile, themeName, author);
  } catch (error) {
    console.error('❌ Conversion failed:', error.message);
    process.exit(1);
  }
}

// Export for programmatic use
module.exports = ZedThemeImporter;

// Run CLI if executed directly
if (require.main === module) {
  main();
}
