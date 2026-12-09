"use server";

import { getServices } from "@/lib/data/catalog";
import { requestIdFromSubmission } from "@/lib/domain/ids";
import { serviceRequestRepository } from "@/lib/data/requests";
import { ServiceRequestSchema } from "@/lib/validation/service";
import { fieldErrorsFrom, type FormFieldErrors } from "@/lib/validation/checkout";

export type ServiceRequestState =
  | { status: "success"; requestId: string }
  | { status: "error"; message: string; fieldErrors?: FormFieldErrors }
  | undefined;

export async function submitServiceRequest(
  _previous: ServiceRequestState,
  formData: FormData,
): Promise<ServiceRequestState> {
  const parsed = ServiceRequestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const data = parsed.data;

  if (Date.now() - data.openedAt < 3000) {
    return { status: "error", message: "Please take a moment to review, then try again." };
  }

  try {
    const services = await getServices();
    const service = services.find((entry) => entry.id === data.serviceId);
    if (!service) {
      return { status: "error", message: "That service is no longer available." };
    }

    const requestId = requestIdFromSubmission(data.submissionId);
    await serviceRequestRepository.create({
      requestId,
      submissionId: data.submissionId,
      createdAt: new Date().toISOString(),
      serviceId: data.serviceId,
      requestType: data.requestType,
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      quantity: data.quantity,
      description: data.description,
    });

    return { status: "success", requestId };
  } catch (error) {
    console.error("[submitServiceRequest]", error);
    return {
      status: "error",
      message: "We could not submit your request right now. Please try again in a moment.",
    };
  }
}
