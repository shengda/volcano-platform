export type WithKeys<Keys extends string | number | symbol> = {
  [Key in Keys]: unknown;
};
