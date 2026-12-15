# Masthead Controls

Adjust note width, text size and light or dark mode from buttons at the top of each note, and show an image behind its title.

This is an unofficial plugin made by an individual. It is not affiliated with or endorsed by Obsidian.

![Buttons at the top of a note](./images/controls-light.png)

![Wide note with larger text in dark mode](./images/controls-dark-wide-130.png)

[한국어 설명](#한국어)

## Buttons

From left to right:

- **Note width**: each click moves to the next of narrow, default, wide and full width
- **−, Reset, +**: text size from 80% to 160% in steps of 10%. Title, headings, tables and code change together. The sidebars do not change
- **Light or dark mode**: switches right away

On phones, one button opens a menu with all of these. Every action is also a command, so you can assign hotkeys.

The choices apply to reading view and editing view, and are kept for the next note and the next start. They are stored on the device for each vault, not in your vault files.

## Cover image

Set the `image` property of a note to a picture in your vault, and reading view shows it behind the title. `cover` works too.

```yaml
---
image: pictures/mountain.jpg
---
```

- A path, `"[[mountain.jpg]]"` and `"![[mountain.jpg]]"` all work. Web addresses are not loaded
- The command **Choose cover image** lists the pictures in your vault and writes the `image` property for you
- On the cover, only `description`, `date`, `updated` and `tags` are shown. All properties are visible in editing view
- Turn on **Show inline title** under **Settings → Appearance** to see the title
- Larger text makes the cover taller

Notes without an image look the same as before.

## File explorer

Opening a top-level folder closes the other top-level folders. Folders inside them stay as they are. **Expand all** still opens everything.

This is on by default. Turn off **Close other top-level folders** in the plugin settings to keep several folders open.

## Themes

Works with any theme. The default width is the one your theme sets: narrow is about 0.8 times and wide is about 1.3 times that width. In the [Masthead](https://github.com/leekh4232/obsidian-masthead) theme this means 700, 860 and 1100 pixels.

## Install

Requires Obsidian 1.8.7 or later.

1. Download `main.js`, `manifest.json` and `styles.css` from the latest release of this repository.
2. Put the files in `.obsidian/plugins/masthead-controls/` inside your vault.
3. Turn on **Masthead Controls** under **Settings → Community plugins**.

## Good to know

- Obsidian has no public API for switching between light and dark mode. The button runs the app's own command "Toggle light/dark mode". If a later version removes that command, only this button stops working and a notice tells you to use the settings.
- Obsidian has no public API for closing folders in the file explorer either. If a later version changes the file explorer, folders may simply stop closing by themselves.
- Changing the mode changes the app's own appearance setting. It stays as it is when you turn the plugin off. Width and text size return to the original.
- If **Base color scheme** is set to adapt to the system, the plugin applies your last choice again on the next start. The choice is dropped when the system or the settings change the mode.
- No network access and no telemetry. The plugin reads only the `image` and `cover` properties of open notes, and changes a note only when you run **Choose cover image**.

## License

[MIT](./LICENSE). Copyright (c) 2026 Lee Kwangho.

The plugin contains no third-party code. The icons are drawn by Obsidian, which includes [Lucide](https://lucide.dev). The release workflow follows the example in the [Obsidian developer documentation](https://docs.obsidian.md).

---

## 한국어

노트 위쪽의 단추로 본문 넓이, 글자 크기, 라이트/다크를 바꾸고, 제목 뒤에 표지 이미지를 보여 주는 플러그인입니다.

개인이 만든 비공식 플러그인입니다. Obsidian과 제휴하거나 보증받지 않았습니다.

### 단추

왼쪽부터 차례로 다음과 같습니다.

- **본문 넓이**: 누를 때마다 좁게, 기본, 넓게, 화면 가득으로 바뀝니다
- **−, 원본, +**: 글자 크기를 80%에서 160%까지 10%씩 바꿉니다. 제목, 표, 코드가 함께 바뀌고 사이드바는 바뀌지 않습니다
- **라이트/다크 전환**: 누르면 바로 바뀝니다

휴대폰에서는 단추 하나를 누르면 같은 기능이 메뉴로 나옵니다. 모든 동작이 명령으로도 있어 단축키를 정할 수 있습니다.

고른 값은 읽기 보기와 편집 보기에 모두 적용되고, 다른 노트를 열거나 앱을 다시 켜도 유지됩니다. 보관함 파일이 아니라 기기에 보관함별로 저장됩니다.

### 표지 이미지

노트의 `image` 속성에 보관함의 이미지를 적으면 읽기 보기에서 제목 뒤에 표지로 보입니다. `cover` 속성도 됩니다.

- 경로, `"[[mountain.jpg]]"`, `"![[mountain.jpg]]"`를 모두 쓸 수 있습니다. 웹 주소는 불러오지 않습니다
- **표지 이미지 고르기** 명령을 실행하면 보관함의 이미지를 골라 `image` 속성에 넣을 수 있습니다
- 표지에는 `description`, `date`, `updated`, `tags`만 보이고, 나머지 속성은 편집 보기에서 보입니다
- 제목을 보려면 **설정 → 모양**에서 노트 안에 제목을 표시하는 설정을 켭니다
- 글자를 키우면 표지도 높아집니다

이미지가 없는 노트는 전과 같습니다.

### 파일 탐색기

맨 위 단계의 폴더를 열면 같은 단계의 다른 폴더가 닫힙니다. 그 안의 폴더는 그대로입니다. **모두 펼치기**는 전처럼 모든 폴더를 엽니다.

처음부터 켜져 있습니다. 여러 폴더를 함께 열어 두려면 플러그인 설정에서 **다른 1단계 폴더 닫기**를 끕니다.

### 테마

어떤 테마에서도 동작하며, 기본 넓이는 쓰고 있는 테마의 값을 따릅니다. 함께 만든 테마는 [Masthead](https://github.com/leekh4232/obsidian-masthead)입니다.

### 설치

옵시디언 1.8.7 이상이 필요합니다.

1. 이 저장소의 최신 릴리스에서 `main.js`, `manifest.json`, `styles.css`를 내려받습니다.
2. 보관함의 `.obsidian/plugins/masthead-controls/` 폴더에 넣습니다.
3. **설정 → 커뮤니티 플러그인**에서 **Masthead Controls**를 켭니다.

### 알아 둘 점

- 옵시디언에는 라이트/다크를 바꾸는 공개 API가 없어 앱에 있는 명령을 대신 실행합니다. 나중에 이 명령이 없어지면 이 단추만 동작하지 않고, 설정에서 바꾸라는 안내가 나옵니다.
- 파일 탐색기의 폴더를 닫는 공개 API도 없어 앱 내부의 폴더 항목을 씁니다. 나중에 탐색기 구조가 바뀌면 다른 폴더가 자동으로 닫히지 않을 수 있습니다.
- 라이트/다크는 앱의 모양 설정을 바꾸는 것이라 플러그인을 꺼도 그대로 남습니다. 넓이와 글자 크기는 원래대로 돌아갑니다.
- 기본 색상을 시스템 설정에 맞춰 두었다면 다음에 켤 때 마지막 선택을 다시 적용합니다. 시스템이나 설정에서 모드가 바뀌면 그 선택은 지워집니다.
- 네트워크에 접속하지 않고 정보를 수집하지 않습니다. 열린 노트의 `image`와 `cover` 속성만 읽으며, **표지 이미지 고르기**를 실행할 때만 노트를 고칩니다.

### 라이선스

[MIT](./LICENSE). Copyright (c) 2026 Lee Kwangho. 제3자의 코드는 들어 있지 않습니다. 아이콘은 옵시디언에 들어 있는 [Lucide](https://lucide.dev)를 앱이 그린 것이고, 릴리스 workflow는 [옵시디언 개발자 문서](https://docs.obsidian.md)의 예시를 따랐습니다.
