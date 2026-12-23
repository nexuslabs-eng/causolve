import { axiosClient } from "@/lib/api/axios-client";

import {
  CreateAdministratorAssignmentRequestSchema,
  CreateAdministratorAssignmentResponseSchema,
  type CreateAdministratorAssignmentRequest,
  type CreateAdministratorAssignmentResponse,
} from "contracts/account-management/administrator-assignment.schema";

export const createAdministratorAssignment = async (
  input: CreateAdministratorAssignmentRequest,
): Promise<CreateAdministratorAssignmentResponse> => {
  const payload = CreateAdministratorAssignmentRequestSchema.parse(input);

  const response = await axiosClient.post<unknown, unknown>(
    "/account/administrator-assignments",
    payload,
  );

  return CreateAdministratorAssignmentResponseSchema.parse(response);
};
