import { ethers } from "hardhat";
import {
  TriggerResolverLibContractContext,
  deployBalanceTriggerLibAndTestContracts,
} from "../utils/deploy";
import { expect } from "chai";
import { NULL_ADDRESS } from "../../constants";

let context: TriggerResolverLibContractContext;

export enum LogicType {
  AND,
  OR,
  OPERAND,
}

describe("TriggerResolverLib", () => {
  before(async () => {
    context = await deployBalanceTriggerLibAndTestContracts();
  });
  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });
  it("should work properly on a tree of one when returning a true resolver", async () => {
    const logicType = LogicType.OPERAND;
    const node1 = {
      logicType: logicType,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };
    const triggerResolverTree = [node1];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.true;
  });
  it("should work properly on a tree of one when returning a false resolver", async () => {
    const logicType = LogicType.OPERAND;
    const node1 = {
      logicType: logicType,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };
    const triggerResolverTree = [node1];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.false;
  });
  /**
   *          OR
   *   /               \
   *  OPERAND (False)   Operand(True)
   */
  it("should work on an a basic OR tree where the right most is true", async () => {
    const logicType = LogicType.OR;

    const leftNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topNode = {
      logicType: logicType,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [topNode, leftNodeFalse, rightNodeFalse];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.true;
  });
  /**
   *          OR
   *   /               \
   *  OPERAND (True)   Operand(False)
   */
  it("should work on an a basic OR tree where the left most is true", async () => {
    const logicType = LogicType.OR;

    const leftNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topNode = {
      logicType: logicType,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [2, 1],
    };

    const triggerResolverTree = [topNode, leftNodeFalse, rightNodeFalse];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.true;
  });
  /**
   *          OR
   *   /               \
   *  OPERAND (False)   Operand(False)
   */
  it("should work on an a basic OR tree where both are false", async () => {
    const logicType = LogicType.OR;

    const leftNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topNode = {
      logicType: logicType,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [topNode, leftNodeFalse, rightNodeFalse];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.false;
  });
  /**
   *          AND
   *   /               \
   *  OPERAND (False)   Operand(True)
   */
  it("should work on an a basic AND tree where left is false", async () => {
    const logicType = LogicType.AND;

    const leftNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightNodeTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topNode = {
      logicType: logicType,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [topNode, leftNodeFalse, rightNodeTrue];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.false;
  });
  /**
   *          AND
   *   /               \
   *  OPERAND (True)   Operand(False)
   */
  it("should work on an a basic AND tree where right is false", async () => {
    const logicType = LogicType.AND;

    const leftNodeTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightNodeFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topNode = {
      logicType: logicType,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [topNode, leftNodeTrue, rightNodeFalse];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.false;
  });
  /**
   *          AND
   *   /               \
   *  OPERAND (True)   Operand(False)
   */
  it("should work on an a basic AND tree where it is true", async () => {
    const logicType = LogicType.AND;

    const leftNodeTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightNodeTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topNode = {
      logicType: logicType,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [topNode, leftNodeTrue, rightNodeTrue];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.true;
  });
  /**
   *              AND (i: 0)
   *       /               \
   *      (OR) (i: 1)       Operand(False) (i: 2)
   *    /           \
   *  False (i: 3)   True (i: 4)
   */
  it("should work on an a nested left tree with a top level AND", async () => {
    const logicType = LogicType.AND;
    // index 1
    const leafNodeLeftFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };
    // index 2
    const leafNodeRightTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const orNode = {
      logicType: LogicType.OR,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [3, 4],
    };

    const rightOperandFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x00",
      },
      childrenIndexes: [],
    };

    const topLevelNodeAnd = {
      logicType: LogicType.AND,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [
      topLevelNodeAnd,
      orNode,
      rightOperandFalse,
      leafNodeLeftFalse,
      leafNodeRightTrue,
    ];
    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.false;
  });
  /**
   *              OR (i: 0)
   *       /               \
   *      (OR) (i: 1)       Operand(False) (i: 2)
   *    /           \
   *  False (i: 3)   True (i: 4)
   */
  it("should work on an a nested left tree with a top level OR", async () => {
    // index 1
    const leafNodeLeftFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };
    // index 2
    const leafNodeRightTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const orNode = {
      logicType: LogicType.OR,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [3, 4],
    };

    const rightOperandFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x00",
      },
      childrenIndexes: [],
    };

    const topLevelNode = {
      logicType: LogicType.OR,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [
      topLevelNode,
      orNode,
      rightOperandFalse,
      leafNodeLeftFalse,
      leafNodeRightTrue,
    ];

    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.true;
  });
  /**
   *              OR (i: 0)
   *       /                                 \
   *      (OR) (i: 1)                        AND (i: 2)
   *    /           \                       /         \
   *  False (i: 3)   False (i: 4)        True (i: 5)  True(i: 6)
   */
  it("should work on an a nested both sides tree with a top level OR", async () => {
    // index 1
    const leafNodeLeftFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };
    // index 2
    const leafNodeRightFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const leftOrNode = {
      logicType: LogicType.OR,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [3, 4],
    };

    const rightAndNode = {
      logicType: LogicType.AND,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [5, 6],
    };

    const rightLeafNodeLeftTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightLeafNodeRightTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topLevelNode = {
      logicType: LogicType.OR,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [
      topLevelNode,
      leftOrNode,
      rightAndNode,
      leafNodeLeftFalse,
      leafNodeRightFalse,
      rightLeafNodeLeftTrue,
      rightLeafNodeRightTrue,
    ];

    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.true;
  });
  /**
   *              AND (i: 0)
   *       /                                 \
   *      (OR) (i: 1)                        AND (i: 2)
   *    /           \                       /         \
   *  False (i: 3)   False (i: 4)        True (i: 5)  True(i: 6)
   */
  it("should work on an a nested both sides tree with a top level OR", async () => {
    // index 1
    const leafNodeLeftFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };
    // index 2
    const leafNodeRightFalse = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.falseResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const leftOrNode = {
      logicType: LogicType.OR,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [3, 4],
    };

    const rightAndNode = {
      logicType: LogicType.AND,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [5, 6],
    };

    const rightLeafNodeLeftTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const rightLeafNodeRightTrue = {
      logicType: LogicType.OPERAND,
      operand: {
        resolver: await context.trueResolverLib.getAddress(),
        resolverArgs: "0x01",
      },
      childrenIndexes: [],
    };

    const topLevelNode = {
      logicType: LogicType.AND,
      operand: {
        // operand is ignored
        resolver: NULL_ADDRESS,
        resolverArgs: "0x00",
      },
      childrenIndexes: [1, 2],
    };

    const triggerResolverTree = [
      topLevelNode,
      leftOrNode,
      rightAndNode,
      leafNodeLeftFalse,
      leafNodeRightFalse,
      rightLeafNodeLeftTrue,
      rightLeafNodeRightTrue,
    ];

    const response = await context.balanceTriggerLib.isValid(
      triggerResolverTree,
      0,
    );
    expect(response).to.be.false;
  });
});
