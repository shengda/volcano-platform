import { config } from "../../config";
import { memoize } from "../../helpers/memoize";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import axios from "axios";

const baseUrl = "https://pro-api.coinmarketcap.com";
const headers = {
  "X-CMC_PRO_API_KEY": config("price.cmc.apiKey"),
};

export const { f: getLatestPriceQuote } = memoize(async function (
  symbol: string,
) {
  try {
    const params = {
      symbol,
    };

    const response = await axios.get(
      `${baseUrl}/v1/cryptocurrency/quotes/latest`,
      { headers, params },
    );

    const priceData = response.data.data[`${symbol}`];

    if (!priceData) return null;
    return {
      price: priceData.quote.USD.price,
      priceChange1H: priceData.quote.USD.percent_change_1h,
      priceChange24H: priceData.quote.USD.percent_change_24h,
      priceChange7D: priceData.quote.USD.percent_change_7d,
      priceChange30D: priceData.quote.USD.percent_change_30d,
      currency: "USD",
      updatedAt: priceData.last_updated,
    };
  } catch (e) {
    try {
      LOG.error(e);
    } catch {
      //
    }
    return {
      price: 0,
      priceChange1H: 0,
      priceChange24H: 0,
      priceChange7D: 0,
      priceChange30D: 0,
      currency: "USD",
      updatedAt: new Date().toISOString(),
    };
  }
});
