# Adapta Nokto Theme

Dark theme with Material Design elements available for both VS Code and Zed editors.

## 🎨 Screenshots

*Add screenshots here*

## 📦 Installation

### For Zed

#### Method 1: Extension (Recommended)
1. Clone this repository or download the files
2. Install as extension:
   ```bash
   # Run the installation script
   ./install-extension.sh
   
   # Or manually copy
   mkdir -p ~/.config/zed/extensions/adapta-nokto
   cp extension.toml ~/.config/zed/extensions/adapta-nokto/
   cp -r themes ~/.config/zed/extensions/adapta-nokto/
   ```

#### Method 2: Direct Theme Installation
```bash
# Copy the theme file directly
cp themes/adapta-nokto.json ~/.config/zed/themes/
```

3. Restart Zed
4. Go to Settings → Theme and select "Adapta Nokto"

### For VS Code

1. Copy the VS Code theme to your themes folder:
   ```bash
   # Windows
   cp themes/adapta-nokto-vscode.json %USERPROFILE%\.vscode\extensions\themes\
   
   # macOS/Linux  
   cp themes/adapta-nokto-vscode.json ~/.vscode/extensions/themes/
   ```

2. Or install manually:
   - Open VS Code
   - Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on macOS)
   - Type "Preferences: Color Theme"
   - Select "Browse Additional Color Themes"
   - Click "Install from VSIX" and select the theme file

## 🛠️ Development

### Generate Zed Theme from VS Code

This repository includes converters to generate Zed themes from VS Code themes:

```bash
# Using the official port converter (recommended)
node zed-theme-importer.js themes/adapta-nokto-vscode.json themes/adapta-nokto.json "Adapta Nokto" "Author"

# Using the custom converter
node vscode-to-zed-converter.js themes/adapta-nokto-vscode.json themes/adapta-nokto.json
```

### Validation

Validate the extension structure:
```bash
node validate-extension.js
```

## 📄 Files Structure

```
adapta-nokto/
├── extension.toml                    # Zed extension configuration
├── themes/
│   ├── adapta-nokto.json            # Zed theme (converted)
│   └── adapta-nokto-vscode.json     # VS Code theme (original)
├── zed-theme-importer.js            # Official Zed converter port
├── vscode-to-zed-converter.js       # Custom converter
├── install-extension.sh             # Installation script
└── validate-extension.js            # Validation utility
```

## 🎯 Theme Details

- **Type**: Dark theme
- **Style**: Material Design elements
- **Colors**: Blue/teal accents with dark gray base
- **Syntax**: Full syntax highlighting for 34+ token types
- **Compatibility**: VS Code → Zed conversion using official mappings

## 📊 Technical Specs

| Feature | VS Code | Zed |
|---------|---------|-----|
| File Size | ~14KB | ~9KB |
| Syntax Tokens | ~100 | 34 |
| Color Properties | ~200 | ~123 |
| Conversion Method | Original | Official Port |

## 🔧 Contributing

1. Modify the VS Code theme (`themes/adapta-nokto-vscode.json`)
2. Regenerate the Zed theme using the converter
3. Test in both editors
4. Submit a pull request

## 📜 License

Based on the original Adapta theme. Conversion tools and utilities provided as-is.