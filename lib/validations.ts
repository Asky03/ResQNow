import { z } from 'zod';

export const createIncidentSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  type: z.enum(['flood', 'fire', 'medical', 'roadblock', 'landslide', 'other']),
  severity: z.enum(['low', 'medium', 'high']),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  addressText: z.string().max(500).optional(),
  reporterNote: z.string().max(1000).optional(),
});

export const incidentActionSchema = z.object({
  action: z.enum(['acknowledge', 'assign', 'resolve']),
  note: z.string().max(1000).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const incidentFiltersSchema = z.object({
  type: z.enum(['flood', 'fire', 'medical', 'roadblock', 'landslide', 'other']).optional(),
  severity: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['open', 'acknowledged', 'assigned', 'resolved']).optional(),
});
