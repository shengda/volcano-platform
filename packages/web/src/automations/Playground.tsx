import { AdvancedAddressSelect } from "../components/AdvancedAddressSelect";
import { TokensSelect } from "../components/TokensSelect";
import { Button } from "../components/ui/Button";
import { InputWithLabel } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import {
  FullSafeIntentFragment,
  GetPriceByReservesQuery,
  SafeIntentStatus,
} from "../gql/generated/graphql";
import { useOrgSafeIntents } from "../hooks/queries/useOrgSafeIntents";
import { LinkOrganization, useNavigateOrg } from "../organization";
import { GET_API_KEYS_QUERY } from "../settings/docs";
import { HYPERNATIVE_TRIGGER_PLAYGROUND_URL } from "../transactions/constants";
import { SelectInput } from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper";
import { AddressType, getAddressFromAddressType } from "../utils/addresses";
import { formatAmount } from "../utils/assets";
import { gql, useMutation, useQuery } from "@apollo/client";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { TokenBasicInfo, TokenInfo } from "@fountain/protocol-sdk";
import {
  ARBITRUM_MAINNET,
  ECOIN_ADDY_ARBITRUM,
  GCOIN_ADDY_ARBITRUM,
} from "@fountain/protocol-sdk/src/assets/ARBITRUM_MAINNET";
import {
  BASE_MAINNET,
  ECOIN_ADDY_BASE,
  GCOIN_ADDY_BASE,
} from "@fountain/protocol-sdk/src/assets/BASE_MAINNET";
import {
  ETH_SEPOLIA,
  ECOIN_ADDY_SEPOLIA,
  GCOIN_ADDY_SEPOLIA,
} from "@fountain/protocol-sdk/src/assets/ETH_SEPOLIA";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ArrowsUpDownIcon } from "@heroicons/react/16/solid";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";
import { toast } from "sonner";
import { useAccount } from "wagmi";

const GET_PRICE_DOC = gql(`
  query GetPriceByReserves(
    $token0: Address!
    $token1: Address!
    $chainId: ChainId!
    $mode: String
  ) {
    getPriceByReserves(
      input: { token0: $token0, token1: $token1, chainId: $chainId, mode: $mode }
    )
  }
`);

const SEND_SOME_COIN_DOC = gql(`
  mutation sendSomeCoin(
    $token: Address!
    $receiver: Address!
    $chainId: ChainId!
    $mode: String
    $rawAmount: String!
  ) {
    sendSomeCoin(
      input: { token: $token, receiver: $receiver, chainId: $chainId, mode: $mode, rawAmount: $rawAmount }
    )
  }
`);

const PROVIDE_LIQUIDITY_DOC = gql(`
  mutation ProvideLiquidity(
    $receiver: Address!
    $token0: Address!
    $token1: Address!
    $chainId: ChainId!
    $mode: String
  ) {
    delegateProvideLiquidity(
      input: {
        receiver: $receiver
        token0: $token0
        token1: $token1
        chainId: $chainId
        mode: $mode
      }
    )
  }
`);

const CHANGE_PRICE_DOC = gql(`
  mutation ChangePrice(
    $token0: Address!
    $token1: Address!
    $chainId: ChainId!
    $newPrice: Float!
    $mode: String
  ) {
    changePrice(
      input: {
        token0: $token0
        token1: $token1
        chainId: $chainId
        newPrice: $newPrice
        mode: $mode
      }
    )
  }
`);

const DEFAULT_PRICE = 1;

type PlaygroundCompatibleChainId =
  | typeof ChainId.ETH_SEPOLIA
  | typeof ChainId.BASE_MAINNET
  | typeof ChainId.ARBITRUM_MAINNET;

const ProvideLiquiditySection = ({
  liquidityReceiver,
  setLiquidityReceiver,
  getLiquidity,
  receiving,
}: {
  liquidityReceiver: AddressType | undefined;
  setLiquidityReceiver: React.Dispatch<
    React.SetStateAction<AddressType | undefined>
  >;
  getLiquidity: () => Promise<void>;
  receiving: boolean;
}) => {
  return (
    <div className="flex flex-row items-center gap-3 rounded-md border p-3">
      <p className="p-3 underline">Provide liquidity</p>
      <div className="flex flex-row items-end gap-1">
        <div className="flex flex-col items-center gap-1">
          <p className="w-full text-sm">Provide liquidity to this pool with:</p>
          <AdvancedAddressSelect
            placeholder="Safe"
            multiple={false}
            onChange={setLiquidityReceiver}
            value={liquidityReceiver}
            allowedAddressTypes={["Safe"]}
          />
        </div>
        <Button
          size="custom"
          className="p-3.5"
          onClick={getLiquidity}
          disabled={!liquidityReceiver || receiving}
        >
          Submit
        </Button>
      </div>
    </div>
  );
};

export const SendSomeCoinSection = ({
  chainId,
  eCoinAddy,
  gCoinAddy,
  tokenToSend,
  setTokenToSend,
}: {
  chainId: ChainId;
  eCoinAddy: Address;
  gCoinAddy: Address;
  tokenToSend: TokenBasicInfo;
  setTokenToSend: (token: TokenBasicInfo) => void;
}) => {
  const [sendSomeCoin, { loading: sendingSomeCoin }] =
    useMutation(SEND_SOME_COIN_DOC);
  const [receiver, setReceiver] = useState<AddressType>();

  return (
    <div className="flex flex-row items-center gap-3 rounded-md border p-3">
      <p className="p-3 underline">Send assets</p>
      <div className="flex flex-row items-end gap-1">
        <div className="flex flex-row items-center gap-1">
          <div>
            <TokensSelect
              filter={(token) => {
                return [
                  eCoinAddy.toLowerCase(),
                  gCoinAddy.toLowerCase(),
                ].includes(token.address.toLowerCase());
              }}
              disableAddToken
              chainId={chainId}
              multiple={false}
              onChange={(value: TokenBasicInfo | undefined) => {
                if (!value) {
                  return;
                }
                setTokenToSend(value);
              }}
              value={tokenToSend}
            />
          </div>
          <p className="text-sm">to</p>
          <AdvancedAddressSelect
            placeholder="Safe"
            multiple={false}
            onChange={setReceiver}
            value={receiver}
            allowedAddressTypes={["Safe"]}
          />
        </div>
        <Button
          disabled={!receiver || !tokenToSend?.address || sendingSomeCoin}
          size="custom"
          className="p-3.5"
          onClick={() => {
            if (receiver && tokenToSend?.address) {
              toast.info("Sending...");
              sendSomeCoin({
                variables: {
                  receiver: getAddressFromAddressType(receiver),
                  token: Address.ofStringOrThrow(tokenToSend.address),
                  chainId,
                  rawAmount: "10",
                },
              })
                .then(() => {
                  toast.success("Sent!");
                })
                .catch(() => {
                  toast.error("Something went wrong...");
                });
            } else {
              toast.error("Please fill out all fields");
            }
          }}
        >
          Submit
        </Button>
      </div>
    </div>
  );
};

const TriggerIntentAction = ({
  intent,
  index,
}: {
  intent: FullSafeIntentFragment;
  index: number;
}) => {
  const hasReachedSigs = intent.signatures.length >= intent.signaturesRequired;
  const isComplete = intent.actionStatus === "COMPLETE";
  const webhookUrl = `${HYPERNATIVE_TRIGGER_PLAYGROUND_URL}/${intent.safeIntentHash}`;
  const [hasFired, setHasFired] = useState(false);
  const { data: apiKeysForUser, loading: isApiKeysLoading } =
    useQuery(GET_API_KEYS_QUERY);

  const navigate = useNavigateOrg();

  const onFire = async () => {
    toast.info("Firing trigger...");
    if (!apiKeysForUser?.apiKeys.length) {
      toast.error("Missing API keys. This shouldn't happen.");
      return;
    }
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "x-api-key": apiKeysForUser.apiKeys[0].key,
        },
      });
      if (response.ok) {
        setHasFired(true);
      } else {
        throw new Error("Response not ok");
      }
    } catch (error) {
      toast.error("Error: Could not fire trigger");
    }
  };
  return (
    <div className="flex flex-col items-center gap-1 rounded-md border p-3">
      <div className="flex flex-row items-center gap-1">
        <div key={intent.id} className="text-sm font-semibold">
          {index + 1}. {intent.name}
        </div>
        <LinkOrganization to={`/safeintent/${intent.id}`} target="_blank">
          <ArrowTopRightOnSquareIcon className="size-4" />
        </LinkOrganization>
      </div>
      {isComplete ? (
        <p className="text-sm text-success">Already complete</p>
      ) : !isApiKeysLoading && !apiKeysForUser.apiKeys.length ? (
        <div className="flex flex-col items-center justify-center gap-1">
          <p className="text-sm text-error">Missing API keys</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              navigate("/settings?tabIndex=3");
            }}
          >
            Add here
          </Button>
        </div>
      ) : hasReachedSigs ? (
        <div className="flex flex-row items-center gap-2">
          <Button
            size="sm"
            className="rounded-md border p-1"
            variant="ghost"
            onClick={onFire}
            disabled={hasFired || isApiKeysLoading}
          >
            <p className="text-sm">Test fire</p>
          </Button>
        </div>
      ) : (
        <p className="text-sm text-error">Missing signatures</p>
      )}
    </div>
  );
};

const TriggerIntentsSection = ({
  playgroundIntents,
}: {
  playgroundIntents: FullSafeIntentFragment[];
}) => {
  return (
    <div className="flex flex-row items-center gap-3 rounded-md border p-3">
      <p className="p-3 underline">Triggers</p>
      <div className="flex flex-col items-center gap-2">
        {playgroundIntents.map((intent, index) => (
          <TriggerIntentAction key={intent.id} intent={intent} index={index} />
        ))}
      </div>
    </div>
  );
};

const PriceSection = ({
  newPrice,
  setNewPrice,
  changePriceAction,
  loading,
  data,
}: {
  newPrice: number;
  setNewPrice: React.Dispatch<React.SetStateAction<number>>;
  changePriceAction: (newPrice: number) => Promise<void>;
  loading: boolean;
  data: GetPriceByReservesQuery | undefined;
}) => {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border p-4">
      {loading ? (
        <Spinner />
      ) : !data ? (
        <p className="text-error">Something went wrong</p>
      ) : (
        <p className="whitespace-nowrap text-sm">
          Current price:{" "}
          {formatAmount(data?.getPriceByReserves, {
            significantDigits: 3,
          })}
        </p>
      )}
      <div className="flex flex-row items-center gap-2">
        <p className="whitespace-nowrap p-3 underline">Change price</p>
        <InputWithLabel
          value={newPrice}
          onChange={(e) => setNewPrice(parseFloat(e.target.value))}
          type="number"
          label="Desired price"
          defaultValue={DEFAULT_PRICE}
          min={0.5}
          max={5}
          disabled={loading}
        />
        <Button
          size="lg"
          onClick={async () => {
            if (newPrice) {
              await changePriceAction(newPrice);
            }
          }}
          disabled={loading}
        >
          Set
        </Button>
      </div>
    </div>
  );
};

export const PlaygroundWrapper = () => {
  const { chainId: _connectedChainId } = useAccount();
  const castedConnectedChainId = _connectedChainId
    ? ChainId.ofInt(BigInt(_connectedChainId))
    : undefined;

  let initChainId: PlaygroundCompatibleChainId = ChainId.ETH_SEPOLIA;
  if (
    castedConnectedChainId === ChainId.ETH_SEPOLIA ||
    castedConnectedChainId === ChainId.BASE_MAINNET ||
    castedConnectedChainId === ChainId.ARBITRUM_MAINNET
  ) {
    initChainId = castedConnectedChainId;
  }

  const [chainId, setChainId] =
    useState<PlaygroundCompatibleChainId>(initChainId);

  const options = [
    {
      label: (
        <div className="flex w-full items-center justify-between">Sepolia</div>
      ),
      value: ChainId.ETH_SEPOLIA,
    },
    {
      label: (
        <div className="flex w-full items-center justify-between">Base</div>
      ),
      value: ChainId.BASE_MAINNET,
    },
    {
      label: (
        <div className="flex w-full items-center justify-between">Arbitrum</div>
      ),
      value: ChainId.ARBITRUM_MAINNET,
    },
  ];

  const getConfig = (chainId: ChainId) => {
    switch (chainId) {
      case ChainId.ETH_SEPOLIA:
        return {
          eCoinAddy: ECOIN_ADDY_SEPOLIA,
          gCoinAddy: GCOIN_ADDY_SEPOLIA,
          tokensList: ETH_SEPOLIA.tokens,
        };
      case ChainId.BASE_MAINNET:
        return {
          eCoinAddy: ECOIN_ADDY_BASE,
          gCoinAddy: GCOIN_ADDY_BASE,
          tokensList: BASE_MAINNET.tokens,
        };
      case ChainId.ARBITRUM_MAINNET:
        return {
          eCoinAddy: ECOIN_ADDY_ARBITRUM,
          gCoinAddy: GCOIN_ADDY_ARBITRUM,
          tokensList: ARBITRUM_MAINNET.tokens,
        };
      default:
        throw new Error("Invalid chainId");
    }
  };

  const { eCoinAddy, gCoinAddy, tokensList } = getConfig(chainId);

  // for send some coin flow. do it here so when you change chain, it resets appropriately
  const [tokenToSend, setTokenToSend] = useState<TokenBasicInfo>(
    requireNotNullish(tokensList.find((token) => token.address === eCoinAddy)),
  );

  return (
    <PageWrapper title="Playground">
      <div className="flex w-full flex-col items-center justify-center ">
        <div className="flex flex-col items-center gap-5 rounded-md border bg-white p-6 md:w-4/5 lg:w-4/5 xl:w-3/5">
          <div className="flex flex-row items-center gap-2">
            <p className="text-sm">Network: </p>
            <SelectInput
              options={options}
              value={chainId}
              onChange={(newVal) => {
                const casted = ChainId.ofString(newVal);
                if (casted) {
                  setChainId(casted);
                  const newestConfig = getConfig(casted);
                  setTokenToSend(
                    requireNotNullish(
                      newestConfig.tokensList.find(
                        (token) => token.address === newestConfig.eCoinAddy,
                      ),
                    ),
                  );
                }
              }}
              showLabel={false}
            />
          </div>
          <Playground
            chainId={chainId}
            gCoinAddy={gCoinAddy}
            eCoinAddy={eCoinAddy}
            tokensList={tokensList}
            tokenToSend={tokenToSend}
            setTokenToSend={setTokenToSend}
          />
        </div>
      </div>
    </PageWrapper>
  );
};

type AcceptedPlaygroundCoins = "GCOIN" | "ECOIN";

const Playground = ({
  chainId,
  gCoinAddy,
  eCoinAddy,
  tokensList,
  tokenToSend,
  setTokenToSend,
}: {
  chainId: PlaygroundCompatibleChainId;
  gCoinAddy: Address;
  eCoinAddy: Address;
  tokensList: readonly TokenInfo[];
  tokenToSend: TokenBasicInfo;
  setTokenToSend: (token: TokenBasicInfo) => void;
}) => {
  ///////////
  // state //
  ///////////

  const [provideLiquidityTo, { loading: receiving }] = useMutation(
    PROVIDE_LIQUIDITY_DOC,
  );

  const [newPrice, setNewPrice] = useState<number>(DEFAULT_PRICE);
  // am storing type instead of actual obj, that way when you switch networks
  // it keeps the same input and output tokens, but updates the object without
  // a useEffect or anything like that.
  const [sellTokenType, setSellTokenType] =
    useState<AcceptedPlaygroundCoins>("GCOIN");
  const [buyTokenType, setBuyTokenType] =
    useState<AcceptedPlaygroundCoins>("ECOIN");
  const [liquidityReceiver, setLiquidityReceiver] = useState<AddressType>();

  const sellToken = sellTokenType === "GCOIN" ? gCoinAddy : eCoinAddy;
  const buyToken = buyTokenType === "GCOIN" ? gCoinAddy : eCoinAddy;
  const [changePrice, { loading: changingPrice }] =
    useMutation(CHANGE_PRICE_DOC);
  const { data: intentsData, loading: isIntentsLoading } = useOrgSafeIntents({
    actionStatuses: [SafeIntentStatus.Active, SafeIntentStatus.Proposed],
    pollInterval: 5000,
  });
  const playgroundIntents = intentsData?.safeIntents.filter(
    (intent) => intent.isForPlayground,
  );

  const mode = "uniswap";

  ///////////////
  // API calls //
  ///////////////
  const {
    data,
    loading: gettingPrice,
    refetch: refetchPrice,
  } = useQuery(GET_PRICE_DOC, {
    variables: {
      token0: sellToken,
      token1: buyToken,
      chainId,
      mode,
    },
  });

  const loading =
    gettingPrice || receiving || changingPrice || isIntentsLoading;

  //////////////////////////
  // callbacks / mutaters //
  //////////////////////////
  const getLiquidity = async () => {
    if (!liquidityReceiver) {
      return;
    }
    toast.info("Providing liquidity... This takes about 1 minute!");

    await provideLiquidityTo({
      variables: {
        receiver: getAddressFromAddressType(liquidityReceiver),
        token0: sellToken,
        token1: buyToken,
        chainId,
        mode,
      },
    });
  };

  const changePriceAction = async (newPrice: number) => {
    toast.info("Triggering price change... This takes about 1 minute!");
    changePrice({
      variables: {
        newPrice,
        token0: sellToken,
        token1: buyToken,
        chainId,
        mode,
      },
    })
      .then(() => {
        refetchPrice();
      })
      .catch(console.error);
  };

  const sellTokenObj = tokensList.find((obj) => obj.address === sellToken);
  const buyTokenObj = tokensList.find((obj) => obj.address === buyToken);

  ///////////////////
  // actual return //
  ///////////////////

  return (
    <>
      <div className="flex flex-row items-center gap-1">
        <TokensSelect
          chainId={chainId}
          maxTokens={30}
          label=""
          placeholder=""
          onChange={() => {}}
          disabled
          value={buyTokenObj}
          multiple={false}
        />

        <Button
          size="icon"
          onClick={() => {
            setSellTokenType((prev) => (prev === "GCOIN" ? "ECOIN" : "GCOIN"));
            setBuyTokenType((prev) => (prev === "GCOIN" ? "ECOIN" : "GCOIN"));
          }}
          variant="ghost"
        >
          <ArrowsUpDownIcon className="h-5 w-5 rotate-90" />
        </Button>
        <TokensSelect
          chainId={chainId}
          maxTokens={30}
          label=""
          placeholder=""
          onChange={() => {}}
          disabled
          value={sellTokenObj}
          multiple={false}
        />
      </div>

      <PriceSection
        data={data}
        newPrice={newPrice}
        setNewPrice={setNewPrice}
        changePriceAction={changePriceAction}
        loading={loading}
      />
      <ProvideLiquiditySection
        liquidityReceiver={liquidityReceiver}
        setLiquidityReceiver={setLiquidityReceiver}
        getLiquidity={getLiquidity}
        receiving={receiving}
      />

      <SendSomeCoinSection
        chainId={chainId}
        gCoinAddy={gCoinAddy}
        eCoinAddy={eCoinAddy}
        tokenToSend={tokenToSend}
        setTokenToSend={setTokenToSend}
      />

      {!!playgroundIntents?.length && (
        <TriggerIntentsSection playgroundIntents={playgroundIntents} />
      )}
    </>
  );
};
