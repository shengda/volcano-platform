import { z } from "zod";

export type SafeSignature = {
  signer: string;
  data: string;
};

export const TriggerToSubSchema = z.object({
  triggerId: z.string(),
  timestamp: z.string(),
  apiKey: z.string(),
});

export type TriggerToSub = z.infer<typeof TriggerToSubSchema>;

export const FetchedIntentDbItemSchema = z.object({
  id: z.string(),
  chain_id: z.string(),
  signature: z.string(),
  wallet_address: z.string(),
  safe_intent_json: z.string(),
  is_for_playground: z.boolean(),
});

export type FetchedIntentDbItem = z.infer<typeof FetchedIntentDbItemSchema>;

export const CompletionResultSchema = z.object({
  success: z.boolean(),
  id: z.string(),
});

export type CompletionResult = z.infer<typeof CompletionResultSchema>;

export interface SubMessageEvent {
  data: {
    message: {
      data: string;
    };
  };
}
