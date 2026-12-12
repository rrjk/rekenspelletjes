# Filling in the game

Work in this order, so logic is tested before anything is drawn.

1. **`<Name>Variants.ts`**: replace `maxAnswer` by the real properties. Each
   variant must be a unique configuration. Data the icon or app derives from a
   variant goes into the extended variant info, computed in `get<Name>Variant`,
   not in the components. Update description and `iconText`, then the tests.
2. **`<Name>Question.ts`**: generate the questions. Keep it a pure function
   without DOM access. Reuse `src/Randomizer.ts`, `src/SumCreationHelpersV2.ts`
   and `src/NumberHelperFunctions.ts`. Test ranges and edge cases, and make sure
   no variant can have an empty set of questions.
3. **`<Name>App.ts`**: if the question is not a sum, replace
   `simple-sum-widget`. It computes the answer itself from the operands and
   operator, so it cannot ask for a missing operand. Look for an existing
   component in `src/` before writing one. `minDigitsAnswer` uses `maxAnswer`.
4. **`<Name>Icon.ts`**: reuse existing elements where possible. Variants must be
   distinguishable. Keep `min-width: 0` and `min-height: 0` on grid items, use
   `box-sizing: border-box` with borders, and reference images with
   `new URL('../../images/...', import.meta.url).href` (string paths break the
   Rollup build).

The answer must be a non-negative integer. Decimals, fractions, negative numbers
or several answer fields need another input component: discuss that first.

Finish by removing the `TODO(game)` comments, then run `npm run lint`,
`npm test`, `npm run build` and `scaffold.mjs check <Name>`.
