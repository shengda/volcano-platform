import {
  TransactionStatus,
  SignerClassification,
} from "../../gql/generated/graphql";
import { TransactionStatusBadge } from "./TransactionStatusBadge";
import { Arrays } from "@fountain/common/src/Arrays";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { Story } from "@ladle/react";

export const TransactionStatusBadgeStory: Story = () => {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Description</th>
          <th scope="col">Badge (sm)</th>
          <th scope="col">Badge (lg)</th>
          <th scope="col">Badge (sm, rounded)</th>
          <th scope="col">Badge (lg, rounded)</th>
        </tr>
      </thead>
      <tbody>
        {CONFIGS.map((c) => (
          <tr className="[&_td]:p-xs" key={c.description}>
            <td>{c.description}</td>
            <td>
              <TransactionStatusBadge {...c.props} size="sm" />
            </td>
            <td>
              <TransactionStatusBadge {...c.props} size="lg" />
            </td>
            <td>
              <TransactionStatusBadge
                {...c.props}
                size="sm"
                rounding="rounded"
              />
            </td>
            <td>
              <TransactionStatusBadge
                {...c.props}
                size="lg"
                rounding="rounded"
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

type Config = Readonly<{
  description: string;
  props: Parameters<typeof TransactionStatusBadge>[0];
}>;

const OTHER_ADDRESS = Address.ofStringOrThrow(
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
);

const CONFIGS: readonly Config[] = (() => {
  const result: Config[] = [];

  result.push({
    description: "Executed",
    props: {
      transaction: {
        status: TransactionStatus.Executed,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: [],
          confirmationsRequired: 1,
        },
      },
    },
  });

  result.push({
    description: "Failed",
    props: {
      transaction: {
        status: TransactionStatus.Failed,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: [],
          confirmationsRequired: 1,
        },
      },
    },
  });

  result.push({
    description: "Replaced",
    props: {
      transaction: {
        status: TransactionStatus.Replaced,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: [],
          confirmationsRequired: 1,
        },
      },
    },
  });

  result.push({
    description: "ReadyToExecuteLater",
    props: {
      transaction: {
        status: TransactionStatus.ReadyToExecuteLater,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: [],
          confirmationsRequired: 1,
        },
      },
    },
  });

  result.push({
    description: "ReadyToExecute",
    props: {
      transaction: {
        status: TransactionStatus.ReadyToExecute,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: [],
          confirmationsRequired: 1,
        },
      },
    },
  });

  result.push({
    description: "ReadyToExecute (as delegate)",
    props: {
      transaction: {
        status: TransactionStatus.ReadyToExecute,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: [],
          confirmationsRequired: 1,
        },
      },
    },
  });

  result.push({
    description: "NeedsApprovals",
    props: {
      transaction: {
        status: TransactionStatus.NeedsApprovals,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: Arrays.iota(66).map((_) => ({
            signerClassification: SignerClassification.Owner,
          })),
          confirmationsRequired: 999,
        },
      },
    },
  });

  result.push({
    description: "NeedsApprovals",
    props: {
      transaction: {
        status: TransactionStatus.NeedsApprovals,
        confirmationDetails: {
          callerOwners: [OTHER_ADDRESS],
          confirmations: Arrays.iota(66).map((_) => ({
            signerClassification: SignerClassification.Owner,
          })),
          confirmationsRequired: 999,
        },
      },
    },
  });

  return result;
})();
