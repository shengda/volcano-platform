import { Comparator, comparing, defaultCompare } from "./Comparator";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("Comparator", () => {
  it("Uses the given standard-library-style comparator", () => {
    const stdLibComparator = (a: number, b: number): number => {
      return a - b;
    };

    const comparator = Comparator.ofComparisonFunction(stdLibComparator);

    return fc.assert(
      fc.property(fc.array(fc.integer()), (ints) => {
        ////// Act
        const actual = ints.toSorted(comparator);

        ////// Assert
        const expected = ints.toSorted(stdLibComparator);

        expect(actual).toEqual(expected);
      }),
    );
  });

  it("Can be composed with other comparators", () => {
    ////// Arrange
    const lengthThenLexicographicComparator: Comparator<string> =
      comparing<string>((x) => x.length).andThen(comparing((x) => x));

    return fc.assert(
      fc.property(fc.array(fc.string()), (strings) => {
        ////// Act
        const actual = strings.toSorted(lengthThenLexicographicComparator);

        ////// Assert
        expect(actual).toEqual(
          strings
            .toSorted(defaultCompare)
            .toSorted((s1, s2) => s1.length - s2.length),
        );
      }),
    );
  });

  describe("comparing", () => {
    it("Compares by the given getter", () => {
      const stringLengthComparator = Comparator.comparing<string>(
        (x) => x.length,
      );

      return fc.assert(
        fc.property(fc.array(fc.string()), (strings) => {
          ////// Act
          const actual = strings.toSorted(stringLengthComparator);

          ////// Assert
          expect(actual.map((x) => x.length)).toEqual(
            strings.map((x) => x.length).toSorted(defaultCompare),
          );
        }),
      );
    });
  });

  describe("comparingWith", () => {
    it("Compares by the getter and sub-comparator", () => {
      type Foo = Readonly<{ number: number }>;
      const fooComparator = Comparator.comparing<Foo>((x) => x.number);

      type Bar = Readonly<{ foo: Foo }>;
      const barComparator = Comparator.comparingWith<Bar, Foo>(
        (x) => x.foo,
        fooComparator,
      );

      return fc.assert(
        fc.property(
          fc.array(
            fc.integer().map(
              (x): Bar => ({
                foo: { number: x },
              }),
            ),
          ),
          (bars) => {
            ////// Act
            const actual = bars.toSorted(barComparator);

            ////// Assert
            expect(actual.map((x) => x.foo.number)).toEqual(
              bars.map((x) => x.foo.number).toSorted(defaultCompare),
            );
          },
        ),
      );
    });
  });
});
