# React Native and Expo

## Components

- **component order:** Order: imports, types, constants, props, context and store hooks, state, derived values, handlers, effects, early returns, `return`.
- **conditional styles, handlers:** Conditional styles (`isDark ? ... : ...`) and multi-statement handlers go above the `return`.
- **inline styles:** Static style arrays, one-call arrows and a two-way string ternary stay inline.
- **`useState`, feature hooks:** Look for a `use<Feature>` hook before adding `useState`.
- **screen layout, safe area:** The shared screen layout owns safe areas, headers and scrolling.

## Native UI

- **tabs, scrolling:** Native tabs and scrolling.
- **tab icons:** Every tab has an icon, filled when active.
- **insets, hidden header:** With `headerShown: false`, pad the top by `insets.top`.
- **icons:** `@expo/vector-icons` for both platforms.
- **jetpack-compose:** Avoid `@expo/ui/jetpack-compose` unless the project uses it.
- **mounted screens, effects:** In navigators that keep screens mounted (`lazy: false`), effects return early when the screen is not active.
- **unshipped platforms:** Keep guards for platforms not shipped yet.
- **screen capture:** Screen-capture protection only on screens with sensitive fields.
- **social sign-out:** Sign out of a social SDK once the credential exchange succeeds.
- **logout, query cache:** Clear the query cache on manual and token-expiry logout, so the next account sees no stale data.
- **OS permissions:** Ask for OS permissions only from a user action.
- **haptics:** Haptics only for toggles and important actions, never navigation, chips or close buttons, or users stop noticing them.
- **native settings, prebuild:** Change native settings through config plugins, and keep `android/` and `ios/` untracked, since a clean prebuild erases hand edits.

## Theme and layout

- **colours, `StyleSheet`:** No colours in `StyleSheet.create`, which cannot follow a theme switch. They come from the theme, above the `return`.
- **deprecated tokens:** Skip `@deprecated` tokens.
- **contrast:** AA contrast in both themes.
- **help text:** Help text is body size.
- **shadows, elevation:** iOS shadows point down (`shadowOffset.height` above `shadowRadius`), without `elevation`, which casts on all sides on Android.
- **dark mode shadows:** Dark mode uses a hairline border.
- **flex, wrappers:** Adjust flex before adding wrappers or fixed widths.
- **removing a wrapper:** Removing a wrapper restores its spacing.
- **centring text:** Centre text with flex and a spacer.
- **pressables:** Pressables have tight hit bounds, with handle and border colours from theme tokens.

## Jest with Expo

- **Jest preset:** `jest-expo` preset.
- **`.env.local`:** Load `.env.local` explicitly in setup.
- **`transformIgnorePatterns`:** One `transformIgnorePatterns` regex holds every ESM exception. Several entries ignore everything.
- **SVG imports:** `.svg` goes through `transform`, not `moduleNameMapper`.
- **mocks:** Mock globally only native modules with no JS fallback.
- **providers:** Render inside the real providers.
- **`waitFor`, `act`:** Assert in `waitFor`. Never wrap `render()` in `act`.

## React Native checks

```bash
grep -n 'style={{' <file>                                   # hoist if conditional
sed -n '/StyleSheet.create/,/^})/p' <file> | grep -nE '#[0-9a-fA-F]{3,8}|rgb'   # must be empty
```
