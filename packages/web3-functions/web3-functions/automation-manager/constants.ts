export const AUTOMATION_MANAGER_ABI = [
  {
    inputs: [
      {
        internalType: "address",
        name: "_automate",
        type: "address",
      },
      {
        internalType: "address",
        name: "_secretSigner",
        type: "address",
      },
      {
        internalType: "address",
        name: "_automationSigner",
        type: "address",
      },
      {
        internalType: "address",
        name: "_owner",
        type: "address",
      },
    ],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "transactionIndex",
        type: "uint256",
      },
    ],
    name: "AutomationExecutionFailed",
    type: "error",
  },
  {
    inputs: [],
    name: "ECDSAInvalidSignature",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "length",
        type: "uint256",
      },
    ],
    name: "ECDSAInvalidSignatureLength",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "s",
        type: "bytes32",
      },
    ],
    name: "ECDSAInvalidSignatureS",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
    ],
    name: "OwnableInvalidOwner",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "account",
        type: "address",
      },
    ],
    name: "OwnableUnauthorizedAccount",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "value",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "length",
        type: "uint256",
      },
    ],
    name: "StringsInsufficientHexLength",
    type: "error",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
    ],
    name: "AutomationCancelled",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "bool",
        name: "isOnchain",
        type: "bool",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
    ],
    name: "AutomationCreated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "transactionIndex",
        type: "uint256",
      },
    ],
    name: "AutomationExecuted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
    ],
    name: "AutomationPaused",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "pendingTxHash",
        type: "bytes32",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "transactionIndex",
        type: "uint256",
      },
    ],
    name: "AutomationPending",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        indexed: true,
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
    ],
    name: "AutomationUnpaused",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "previousOwner",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "newOwner",
        type: "address",
      },
    ],
    name: "OwnershipTransferred",
    type: "event",
  },
  {
    inputs: [],
    name: "DOMAIN_SEPARATOR_TYPEHASH",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "NAME",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "VERSION",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "automate",
    outputs: [
      {
        internalType: "contract IAutomate",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "safe",
        type: "address",
      },
    ],
    name: "automationNonces",
    outputs: [
      {
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "automationSigner",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "automationNonce",
        type: "uint256",
      },
    ],
    name: "automations",
    outputs: [
      {
        internalType: "enum GEBoolLib.Bool",
        name: "status",
        type: "uint8",
      },
      {
        internalType: "bool",
        name: "approvalRequired",
        type: "bool",
      },
      {
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        internalType: "uint256",
        name: "transactionIndex",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "maxExecutions",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "deadline",
        type: "uint256",
      },
      {
        internalType: "bytes32",
        name: "automationHash",
        type: "bytes32",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        internalType: "bytes32",
        name: "_taskId",
        type: "bytes32",
      },
    ],
    name: "cancelAutomation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "_transaction",
        type: "tuple",
      },
      {
        components: [
          {
            internalType: "enum TriggerResolverLib.LogicType",
            name: "logicType",
            type: "uint8",
          },
          {
            components: [
              {
                internalType: "address",
                name: "resolver",
                type: "address",
              },
              {
                internalType: "bytes",
                name: "resolverArgs",
                type: "bytes",
              },
            ],
            internalType: "struct TriggerResolverLib.Operand",
            name: "operand",
            type: "tuple",
          },
          {
            internalType: "uint8[]",
            name: "childrenIndexes",
            type: "uint8[]",
          },
        ],
        internalType: "struct TriggerResolverLib.TriggerResolverNode[]",
        name: "_triggerResolverTree",
        type: "tuple[]",
      },
    ],
    name: "checker",
    outputs: [
      {
        internalType: "bool",
        name: "canExec",
        type: "bool",
      },
      {
        internalType: "bytes",
        name: "execPayload",
        type: "bytes",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        components: [
          {
            components: [
              {
                internalType: "address",
                name: "to",
                type: "address",
              },
              {
                internalType: "bytes",
                name: "data",
                type: "bytes",
              },
              {
                internalType: "uint256",
                name: "value",
                type: "uint256",
              },
              {
                internalType: "enum SafeTypes.Operation",
                name: "operation",
                type: "uint8",
              },
            ],
            internalType: "struct SafeTypes.Tx",
            name: "transaction",
            type: "tuple",
          },
          {
            components: [
              {
                internalType: "enum TriggerResolverLib.LogicType",
                name: "logicType",
                type: "uint8",
              },
              {
                components: [
                  {
                    internalType: "address",
                    name: "resolver",
                    type: "address",
                  },
                  {
                    internalType: "bytes",
                    name: "resolverArgs",
                    type: "bytes",
                  },
                ],
                internalType: "struct TriggerResolverLib.Operand",
                name: "operand",
                type: "tuple",
              },
              {
                internalType: "uint8[]",
                name: "childrenIndexes",
                type: "uint8[]",
              },
            ],
            internalType: "struct TriggerResolverLib.TriggerResolverNode[]",
            name: "triggerResolverTree",
            type: "tuple[]",
          },
          {
            components: [
              {
                internalType: "enum GelatoTypes.Module[]",
                name: "modules",
                type: "uint8[]",
              },
              {
                internalType: "bytes[]",
                name: "args",
                type: "bytes[]",
              },
            ],
            internalType: "struct GelatoTypes.ModuleData",
            name: "moduleData",
            type: "tuple",
          },
          {
            internalType: "uint256",
            name: "maxExecutions",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "deadline",
            type: "uint256",
          },
          {
            internalType: "address[]",
            name: "approvers",
            type: "address[]",
          },
          {
            internalType: "address",
            name: "feeToken",
            type: "address",
          },
        ],
        internalType: "struct AutomationManager.AutomationRequest",
        name: "_request",
        type: "tuple",
      },
    ],
    name: "createAutomation",
    outputs: [
      {
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        internalType: "bytes",
        name: "resolverArgData",
        type: "bytes",
      },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        components: [
          {
            internalType: "string",
            name: "offchainFunctionHash",
            type: "string",
          },
          {
            internalType: "string",
            name: "transactionGenerator",
            type: "string",
          },
          {
            internalType: "string",
            name: "transactionArgs",
            type: "string",
          },
          {
            internalType: "string",
            name: "resolverTreeArgs",
            type: "string",
          },
          {
            components: [
              {
                internalType: "enum GelatoTypes.Module[]",
                name: "modules",
                type: "uint8[]",
              },
              {
                internalType: "bytes[]",
                name: "args",
                type: "bytes[]",
              },
            ],
            internalType: "struct GelatoTypes.ModuleData",
            name: "moduleData",
            type: "tuple",
          },
          {
            internalType: "uint256",
            name: "maxExecutions",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "deadline",
            type: "uint256",
          },
          {
            internalType: "address[]",
            name: "approvers",
            type: "address[]",
          },
          {
            internalType: "address",
            name: "feeToken",
            type: "address",
          },
        ],
        internalType: "struct AutomationManager.OffchainAutomationRequest",
        name: "_request",
        type: "tuple",
      },
    ],
    name: "createOffchainAutomation",
    outputs: [
      {
        internalType: "bytes32",
        name: "taskId",
        type: "bytes32",
      },
      {
        internalType: "bytes",
        name: "web3FunctionArgData",
        type: "bytes",
      },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "domainSeparator",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "enable",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "_transaction",
        type: "tuple",
      },
    ],
    name: "executeAutomation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        internalType: "bytes32",
        name: "_automationHash",
        type: "bytes32",
      },
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "_transaction",
        type: "tuple",
      },
      {
        internalType: "bytes",
        name: "_signature",
        type: "bytes",
      },
    ],
    name: "executeOffchainAutomation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "_transaction",
        type: "tuple",
      },
      {
        internalType: "uint256",
        name: "_transactionIndex",
        type: "uint256",
      },
    ],
    name: "executePendingTx",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "_transaction",
        type: "tuple",
      },
    ],
    name: "getAutomationHash",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx[]",
        name: "_txs",
        type: "tuple[]",
      },
    ],
    name: "getExecTx",
    outputs: [
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "execTx",
        type: "tuple",
      },
    ],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        internalType: "string",
        name: "_transactionGenerator",
        type: "string",
      },
      {
        internalType: "string",
        name: "_transactionArgs",
        type: "string",
      },
      {
        internalType: "string",
        name: "_resolverTreeArgs",
        type: "string",
      },
    ],
    name: "getOffchainAutomationHash",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "_transactionIndex",
        type: "uint256",
      },
      {
        components: [
          {
            internalType: "address",
            name: "to",
            type: "address",
          },
          {
            internalType: "bytes",
            name: "data",
            type: "bytes",
          },
          {
            internalType: "uint256",
            name: "value",
            type: "uint256",
          },
          {
            internalType: "enum SafeTypes.Operation",
            name: "operation",
            type: "uint8",
          },
        ],
        internalType: "struct SafeTypes.Tx",
        name: "_transaction",
        type: "tuple",
      },
    ],
    name: "getPendingTxHash",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
    ],
    name: "isActiveAutomation",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "_approver",
        type: "address",
      },
    ],
    name: "isApprover",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "hash",
        type: "bytes32",
      },
      {
        internalType: "bytes",
        name: "signature",
        type: "bytes",
      },
    ],
    name: "isValidSignature",
    outputs: [
      {
        internalType: "bytes4",
        name: "",
        type: "bytes4",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "moduleAddress",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
    ],
    name: "pauseAutomation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "renounceOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "secretSigner",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "bytes4",
        name: "interfaceId",
        type: "bytes4",
      },
    ],
    name: "supportsInterface",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "newOwner",
        type: "address",
      },
    ],
    name: "transferOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_safe",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "_automationNonce",
        type: "uint256",
      },
    ],
    name: "unpauseAutomation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_newSigner",
        type: "address",
      },
    ],
    name: "updateAutomationSigner",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_newSigner",
        type: "address",
      },
    ],
    name: "updateSecretSigner",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

export const NATIVE_CURRENCY_ADDRESS_W3_FUNC =
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";

export const CHAIN_ID_TO_WETH: Record<number, `0x${string}`> = {
  [8453]: "0x4200000000000000000000000000000000000006",
  [1]: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
  [11155111]: "0x7b79995e5f793a07bc00c21412e50ecae098e7f9",
  [42161]: "0x82af49447d8a07e3bd95bd0d56f35241523fbab1",
};

export const ERC20_ABI = [
  "function balanceOf(address account) external view returns (uint256)",
  "function approve(address spender, uint256 amount) external returns (bool)",
];
export const HEALTH_FACTOR_ABI_HELPERS = [
  "function safeIncreaseAllowance(address token, uint256 amount)",
  "function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)",
  "function borrow(address asset,uint256 amount,uint256 interestRateMode,uint16 referralCode,address onBehalfOf)",
  "function withdraw(address asset, uint256 amount, address to) external returns (uint256)",
];

export const ORACLE_ABI = [
  "function getAssetPrice(address asset) external view returns (uint256)",
];

export const WETH_ABI = [
  "function deposit() external payable",
  "function withdraw(uint) external",
];

export const STABLE_SWAP_ABI = [
  "function calc_token_amount(uint256[] memory _amounts, bool _is_deposit) external view returns (uint256)",
  "function remove_liquidity_one_coin(uint256 _token_amount,int128 i,uint256 _min_amount) external returns (uint256)",
  "function add_liquidity(uint256[] memory _amounts,uint256 _min_mint_amount) external returns (uint256)",
];
