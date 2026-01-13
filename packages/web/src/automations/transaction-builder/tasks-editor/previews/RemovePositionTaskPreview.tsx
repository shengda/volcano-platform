import { TokenLogoWithSymbol } from "../../../../components/TokenLogoWithSymbol";
import { displayDuration } from "../../../../lib/utils";
import { CurveIcon } from "../../../../ui/assets/CurveIcon";
import { UniswapIcon } from "../../../../ui/assets/UniswapIcon";
import { PreviewCard } from "../../PreviewCard";
import { RemovePositionData } from "../tasks.types";
import { ArrowRightIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = {
  index: number;
  data: RemovePositionData;
  onEdit?: () => void;
  viewOnly?: boolean;
  onDelete?: () => void;
};

export const RemovePositionTaskPreview: React.FC<Props> = ({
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
            <p className="text-xs font-medium">Remove Position</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-row justify-between">
          <div className="flex flex-col">
            <p className="mb-0.5 text-xs text-muted">Protocol</p>
            <div className="flex flex-row items-center gap-1">
              {data.protocol === "Curve" && <CurveIcon />}
              {data.protocol === "Uniswap" && <UniswapIcon />}
              <p className="text-sm">{data.protocol}</p>
            </div>
          </div>
          {data.tokenToLiquidate && data.tokenToConvertInto && (
            <div className="flex flex-col">
              <p className="mb-0.5 text-xs text-muted">Converting</p>
              <div className="flex flex-row items-center gap-1">
                <div>
                  <TokenLogoWithSymbol token={data.tokenToLiquidate} />
                </div>
                <ArrowRightIcon className="h-4 w-4" />
                <div>
                  <TokenLogoWithSymbol token={data.tokenToConvertInto} />
                </div>
              </div>
            </div>
          )}
        </div>
        {data.twapSettings && data.twapSettings.executions > 1 && (
          <>
            <p className="mb-0.5 text-xs text-muted">Execution settings</p>
            <p className="text-sm">
              {data.twapSettings.executions} executions{" "}
              {displayDuration({
                durationInMs: data.twapSettings.intervalInMs,
              })}
            </p>
          </>
        )}

        <div className="flex flex-col">
          <p className="mb-0.5 text-xs text-muted">Pool</p>
          <p className="text-sm">{data.poolAddress}</p>
        </div>

        {data.type === "depeg" && (
          <>
            <p className="mb-0.5 text-xs text-muted">Depeg settings</p>
            {data.depegConfigs.map((config, index) => (
              <div key={index} className="flex flex-row gap-1">
                <p className="text-sm">
                  {config.percentageDepeg}% depeg, {config.swapPercentage}% swap
                </p>
              </div>
            ))}
          </>
        )}
      </div>
    </PreviewCard>
  );
};
