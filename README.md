<p align="center">
  <img src="public/logo.svg" width="100" alt="24">
</p>

# 24

[![build](https://github.com/remarkablegames/24/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/24/actions/workflows/build.yml)
[![test](https://github.com/remarkablegames/24/actions/workflows/test.yml/badge.svg)](https://github.com/remarkablegames/24/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/remarkablegames/24/graph/badge.svg?token=DEr2eVeqdz)](https://codecov.io/gh/remarkablegames/24)

🟰 **24** is a math puzzle game: combine all four numbers exactly once using +, −, ×, and ÷ to make 24.

Play in your browser:

- [remarkablegames](https://remarkablegames.org/24/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/24/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/24/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/24/releases/latest/download/linux.zip)

## How to Play

1. Pick a number tile, choose an operator (+, −, ×, ÷), then pick a second tile to combine them.
2. Use all four numbers exactly once.
3. Keep combining until one tile remains. Make **24** to win.
4. Fractions are exact, so intermediate results like `6/7` are allowed.
5. Use <kbd>Hint</kbd>, <kbd>Undo</kbd>, <kbd>Reset</kbd>, or <kbd>New</kbd> if you get stuck.

## Features

- Easy (1–9), Medium (1–10), and Hard (1–13) puzzles.
- Exact fraction arithmetic with dead-end, divide-by-zero, and wrong-result detection.
- Hints, undo, reset, and new puzzle controls.
- Per-difficulty solved counters saved locally.
- Responsive, accessible light/dark interface with sound effects.

## Credits

- Sounds from [websfx](https://github.com/remarkablemark/websfx)

## Prerequisites

[nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
brew install nvm
```

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/24.git
cd 24
```

Install the dependencies:

```sh
npm install
```

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in development mode.

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run lint`

Checks the code quality.

### `npm run lint:tsc`

Checks for type errors.

### `npm test`

Runs the tests.

## License

[MIT](LICENSE)
