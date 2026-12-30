import { z } from 'zod';
import { SERVICE_REQUEST_STATUSES } from './requests.repository.js';

export const UpdateServiceRequestStatusSchema = z.object({
  status: z.enum(SERVICE_REQUEST_STATUSES, { message: 'Choose a valid request status' }),
});
