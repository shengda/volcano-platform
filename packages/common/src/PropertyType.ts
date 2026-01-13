/**
 * Extracts the type of a specific property from an object type.
 *
 * @template T - The object type from which to extract the property type.
 * @template K - The key of the property whose type is to be extracted. It must be a key of T.
 *
 * @example
 * interface Person {
 *   name: string;
 *   age: number;
 *   city: string;
 * }
 *
 * // Extracting the type of the 'name' property
 * type NameType = PropertyType<Person, 'name'>;
 * // NameType is now of type string
 *
 * // Extracting the type of the 'age' property
 * type AgeType = PropertyType<Person, 'age'>;
 * // AgeType is now of type number
 */
export type PropertyType<T, K extends keyof T> = T[K];
