import { z } from 'zod';
import { STATUSES } from '../common/status.js';

export const UpdateOrderStatusSchema = z.object({
  status: z.enum(STATUSES, { message: 'Choose a valid order status' }),
});
