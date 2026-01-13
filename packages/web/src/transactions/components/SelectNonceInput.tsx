import { GetSafeTransactionsDataQuery } from "../../gql/generated/graphql";
import { SafeWithNonce } from "../../safes/types";
import { Divider } from "../../ui/components/Divider";
import { SelectInput } from "../../ui/components/Select";
import { groupBy, useQueryParams } from "../../utils";
import { TransactionTypeBadge } from "./TransactionTypeBadge";
import { Arrays } from "@fountain/common/src/Arrays";
import { InformationCircleIcon } from "@heroicons/react/16/solid";
import { useCallback, useEffect, useMemo } from "react";
import { twMerge } from "tailwind-merge";

//
// #region SelectNonceOption {{{
//

const SelectNonceOption = ({
  nonce,
  onClick,
  isRecommendedNonce,
  nonceUniqueTransactionsType,
  variant = "default",
}: Readonly<{
  nonce: string;
  onClick: () => void;
  isRecommendedNonce?: boolean;
  nonceUniqueTransactionsType?: Array<
    GetSafeTransactionsDataQuery["transactions"][number]["__typename"]
  >;
  variant?: "default" | "borderless";
}>) => {
  return (
    <div
      className={twMerge(
        "flex w-full cursor-pointer items-center justify-between rounded-md border border-primary p-xs hover:bg-action-tertiary-hover",
        variant === "borderless" && "border-none !p-0 hover:bg-inherit",
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-1">
        <p className="text-sm text-muted">#</p>
        <p className="text-sm font-medium text-black">{nonce}</p>
      </div>

      {isRecommendedNonce && (
        <p className="text-sm text-muted">New Transaction</p>
      )}
      {!isRecommendedNonce && (
        <div className="flex items-center gap-2xs">
          {nonceUniqueTransactionsType?.map((t) => (
            <TransactionTypeBadge key={t} txTypename={t} />
          ))}
        </div>
      )}
    </div>
  );
};

//
// #endregion SelectNonceOption }}}
// #region SelectNonceInput {{{
//

export const SelectNonceInput = ({
  safe,
  transactions,
  value,
  onChange,
  keepCurrentNonce,
}: Readonly<{
  value: number | undefined;
  transactions: GetSafeTransactionsDataQuery | undefined;
  safe: SafeWithNonce | undefined;
  onChange: ((value: number) => void) | undefined;
  keepCurrentNonce?: boolean;
}>) => {
  const params = useQueryParams();
  const transactionsGroupedByNonce = useMemo(() => {
    if (!safe || !transactions) return;
    const pendingTransactions = transactions.transactions.filter(
      (tx) => "nonce" in tx && tx.nonce >= safe.currentNonce,
    );
    return groupBy(pendingTransactions, (tx) =>
      String("nonce" in tx ? tx.nonce : -1),
    );
  }, [safe, transactions]);

  useEffect(() => {
    const preselectedNonce = params.get("replaceNonce");
    // only call onchange if the nonce is ok to be replaced
    if (
      preselectedNonce !== undefined &&
      preselectedNonce !== null &&
      Object.keys(transactionsGroupedByNonce ?? {}).includes(preselectedNonce)
    ) {
      onChange?.(Number(preselectedNonce));
    } else if (safe?.recommendedNonce !== undefined) {
      onChange?.(keepCurrentNonce ? safe.currentNonce : safe.recommendedNonce);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const optionsParsed = useMemo(() => {
    if (!transactionsGroupedByNonce) return [];
    return Object.keys(transactionsGroupedByNonce).map((t) => ({
      label: (
        <SelectNonceOption
          nonce={t}
          onClick={() => undefined}
          variant="borderless"
        />
      ),
      value: String(t),
    }));
  }, [transactionsGroupedByNonce]);

  const handleChange = useCallback(
    (opt: string, fcn: (v: string) => void) => {
      fcn(opt);
      onChange?.(Number(opt));
    },
    [onChange],
  );

  return (
    <div>
      <div className="mb-2xs flex items-center gap-2xs">
        <p className="text-sm font-medium text-headings">Nonce</p>
        <InformationCircleIcon className="h-4 w-4 fill-icon-brand" />
      </div>
      <SelectInput
        options={[
          {
            label: (
              <SelectNonceOption
                nonce={String(safe?.recommendedNonce)}
                onClick={() => undefined}
                variant="borderless"
              />
            ),
            value: String(safe?.recommendedNonce),
          },
          ...optionsParsed,
        ]}
        value={String(value)}
        placeholder="Select nonce"
        showLabel={false}
        renderCustomList={(_, handleOptionClick) => (
          <div className="p-xs">
            <div className="mb-2xs flex items-center gap-2xs">
              <p className="text-sm font-medium text-headings">
                Recommended Nonce
              </p>
              <InformationCircleIcon className="h-4 w-4 fill-icon-brand" />
            </div>
            <SelectNonceOption
              nonce={String(safe?.recommendedNonce)}
              onClick={() =>
                handleChange(String(safe?.recommendedNonce), handleOptionClick)
              }
              isRecommendedNonce
            />
            {optionsParsed && optionsParsed.length > 0 && (
              <>
                <Divider className="my-4" />
                <div className="mb-2xs flex items-center gap-2xs">
                  <p className="text-sm font-medium text-headings">
                    Replace existing
                  </p>
                  <InformationCircleIcon className="h-4 w-4 fill-icon-brand" />
                </div>
                <div className="flex flex-col gap-2xs">
                  {optionsParsed.map((option) => (
                    <SelectNonceOption
                      nonce={option.value}
                      onClick={() =>
                        handleChange(option.value, handleOptionClick)
                      }
                      key={option.value}
                      nonceUniqueTransactionsType={
                        transactionsGroupedByNonce
                          ? Arrays.getUniqueValues(
                              transactionsGroupedByNonce[option.value]!.map(
                                (t) => t.__typename,
                              ),
                            )
                          : undefined
                      }
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      />
    </div>
  );
};
