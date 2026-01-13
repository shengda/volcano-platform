# Fountain Web3 Function Development

## Development

### Define new resolvers

1. Create new resolver in a separate file under /resolvers;
2. Add a new resolver type in /resolvers/types.ts;
3. Implement checkResolverNode() in /resolvers/types.ts to handle the new resolver.

### Define new transaction generators

1. Create new transacction generator in a separate file under /transaction-generators;
2. Add a new transaction generator type in /transaction-generators/types.ts;
3. Implement generateTransaction() in /transaction-generators/types.ts to handle the new transaction generator.

### Add test cases

## Testing

```
npx hardhat test test/web3-functions/automation-manager/index.test.ts
```
