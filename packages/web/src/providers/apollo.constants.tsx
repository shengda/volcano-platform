/**
 * This object configures the following Apollo Client optimizations:
 *
 * 1) Query normalization
 *
 * Apollo Client can normalize queries, that is, if the same object is returned
 * by different queries, it will be extracted and queries will only store reference
 * to this object. For that to work, Apollo Client needs to know how to uniquely
 * identify objects in the cache. This is done using `keyFields` option.
 * By default, Apollo Client will use `id` field to identify objects in the cache.
 *
 * 2) Cache redirects
 *
 * If we fetch an array of objects and then we want to fetch a single object, it may happen
 * that the object is already in the array. In that case, we can instruct Apollo Client
 * not to perform any network requests and just return the object from the array.
 * This will only work if the object in the array has all the fields requested for the single
 * object.
 */
export const TYPE_POLICIES = {
  Safe: {
    keyFields: ["safeId"],
  },
  PolicyRules: {
    keyFields: ["groupId"],
  },
  Wallet: {
    keyFields: ["walletId"],
  },
  Contact: {
    keyFields: ["contactId"],
  },
  OwnerTransaction: {
    keyFields: ["transactionId"],
  },
  DelegateTransaction: {
    keyFields: ["transactionId"],
  },
  Query: {
    fields: {
      safe: {
        read(_, { args, toReference }) {
          // Returning undefined means that query
          // will be executed normally.
          if (!args.input.safeId) return undefined;

          return toReference({
            __typename: "Safe",
            safeId: args.input.safeId,
          });
        },
      },
    },
  },
} as const;
