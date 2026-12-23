import {
  ConfirmAccountDeletionRequestSchema,
  ConfirmAccountDeletionResponseSchema,
  CreateAccountDeletionRequestResponseSchema,
  CreateAccountDeletionRequestSchema,
  AccountDeletionEligibilitySchema,
  type AccountDeletionEligibility,
  type ConfirmAccountDeletionRequest,
  type ConfirmAccountDeletionResponse,
  type CreateAccountDeletionRequest,
  type CreateAccountDeletionRequestResponse,
} from "contracts/account-management/account-deletion.schema";
import { axiosClient } from "@/lib/api/axios-client";

export const getAccountDeletionEligibility = async (): Promise<AccountDeletionEligibility> => {
  const response = await axiosClient.get<unknown, unknown>("/account/deletion/eligibility");

  return AccountDeletionEligibilitySchema.parse(response);
};

export const createAccountDeletionRequest = async (
  input: CreateAccountDeletionRequest,
): Promise<CreateAccountDeletionRequestResponse> => {
  const response = await axiosClient.post<unknown, unknown>(
    "/account/deletion",
    CreateAccountDeletionRequestSchema.parse(input),
  );

  return CreateAccountDeletionRequestResponseSchema.parse(response);
};

export const confirmAccountDeletion = async (
  input: ConfirmAccountDeletionRequest,
): Promise<ConfirmAccountDeletionResponse> => {
  const response = await axiosClient.post<unknown, unknown>(
    "/account/deletion/confirm",
    ConfirmAccountDeletionRequestSchema.parse(input),
  );

  return ConfirmAccountDeletionResponseSchema.parse(response);
};
