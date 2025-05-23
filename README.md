
<p align="center" style="margin-bottom: 0px !important;">
  <img width="200" src="public/EM-PoY4WkAIk6ud.png" alt="Bowser Logo" align="center">
</p>
<h1 align="center" style="margin-top: 0px;">LUDWIG</h1>

<p align="center" >Baby of Bowser and More Powerful Builder Enterprise Rules</p>

Ludwig is the companion ot the standardized frames prototype [here](https://github.com/uscensusbureau/standardized_frames_prototype/).  It serves as the front end for the prototype.
## Quickstart
1. Cslone the project. NOTE: see the instructions in the standardized frames repo for setting up your SSH key.
2. `cd` to the project folder and then run `npm install` to install all the required packages locally for the project.
3. Run `npm start` to launch the app.
4. Navigate to `http://localhost:5173/ludwig` if default browser doesn't open. The app will automatically reload 
if you change any of the source files.


# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default {
  // other rules...
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
  },
}
```

- Replace `plugin:@typescript-eslint/recommended` to `plugin:@typescript-eslint/recommended-type-checked` or `plugin:@typescript-eslint/strict-type-checked`
- Optionally add `plugin:@typescript-eslint/stylistic-type-checked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and add `plugin:react/recommended` & `plugin:react/jsx-runtime` to the `extends` list
