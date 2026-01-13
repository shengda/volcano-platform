import { TokenLogoWithSymbol } from "../../../../components/TokenLogoWithSymbol";
import { CurveIcon } from "../../../../ui/assets/CurveIcon";
import { titleCase } from "../../../../utils";
import { PreviewCard } from "../../PreviewCard";
import {
  CollateralManagerData,
  CollatPool,
  AdjustHealthFactorOption,
  HF_OPTION_TO_CLEAN,
} from "../tasks.types";
import { HealthFactorActOn } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = {
  index: number;
  data: CollateralManagerData;
  onEdit?: () => void;
  viewOnly?: boolean;
  onDelete?: () => void;
};

const PreviewCollatOption = ({
  type,
  collatOption,
  collatPool,
}: {
  type: HealthFactorActOn;
  collatOption: AdjustHealthFactorOption;
  collatPool: CollatPool | undefined;
}) => {
  return (
    <div className="flex w-1/2 flex-row items-center justify-between">
      <div className="flex flex-col">
        <p className="mb-0.5 text-xs text-muted">
          {type === "undercollat"
            ? "When undercollateralized"
            : "When overcollateralized"}
        </p>
        <p className="text-sm">{HF_OPTION_TO_CLEAN[type][collatOption]}</p>
      </div>
      {collatPool && (
        <div>
          <p className="mb-0.5 text-xs text-muted">
            {type === "undercollat" ? "Pull from" : "Feed into"}
          </p>
          <div className="flex flex-row items-center gap-1">
            <CurveIcon />
            <p className="text-sm">{titleCase(collatPool.type)} position</p>
          </div>
        </div>
      )}
    </div>
  );
};

export const CollateralManagerTaskPreview: React.FC<Props> = ({
  data,
  viewOnly,
  index,
  onEdit,
  onDelete,
}) => {
  return (
    <PreviewCard
      onEdit={onEdit}
      onDelete={onDelete}
      viewOnly={viewOnly}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg bg-information px-2 py-1 text-information">
            <DocumentTextIcon className="h-3 w-3" />
            <p className="text-xs font-medium">Collateral Manager</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-row justify-between">
          <div className="flex flex-col">
            <p className="mb-0.5 text-xs text-muted">Protocol</p>
            <p className="text-sm">{data.protocol}</p>
          </div>
          <div className="flex flex-col">
            <div className="flex flex-row items-center gap-2">
              {data.debtToken && (
                <div>
                  <p className="mb-0.5 text-xs text-muted">Debt token</p>
                  <TokenLogoWithSymbol token={data.debtToken} />
                </div>
              )}
              {data.debtToken && data.collateralToken && (
                <p className="text-sm">with</p>
              )}
              {data.collateralToken && (
                <div>
                  <p className="mb-0.5 text-xs text-muted">Collateral token</p>
                  <TokenLogoWithSymbol token={data.collateralToken} />
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col">
          <p className="mb-0.5 text-xs text-muted">Target health factor</p>
          <p className="text-sm">{data.targetHealthFactor}</p>
        </div>
        <PreviewCollatOption
          // text="When undercollateralized"
          type="undercollat"
          collatOption={data.underCollatOption}
          collatPool={data.underCollatPool}
        />
        <PreviewCollatOption
          // text="When overcollateralized"
          type="overcollat"
          collatOption={data.overCollatOption}
          collatPool={data.overCollatPool}
        />
      </div>
    </PreviewCard>
  );
};
