/* eslint-disable no-console */
import { CurveLiquidityRemover__factory } from "@fountain/solidity";
import { ethers } from "ethers";

async function main() {
  const curveAbi = CurveLiquidityRemover__factory.abi;
  const curveInterface = CurveLiquidityRemover__factory.createInterface();

  for (const event of curveAbi) {
    // Check if the item is a function or event
    if (event.type === "event" || event.type === "error") {
      // Deconstruct the event: function name and types of inputs
      const inputs = event.inputs.map((input) => input.type).join(",");
      const signature = `${event.type} - ${event.name}(${inputs})`;

      // Log the event signature hash
      console.log(`${signature}: ${ethers.id(signature)}`);
    } else if (event.type === "function") {
      console.log(
        `${event.name}: ${curveInterface.getFunction(event.name)?.selector}`,
      );
    }
  }
}

main();
