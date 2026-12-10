import { z } from 'zod';

export const ALLOWED_FEATURES = [
  'authentication',
  'registration_login',
  'rbac',
  'crud',
  'admin_dashboard',
  'user_dashboard',
  'rest_api',
  'file_uploads',
  'search_filtering',
  'pagination',
  'form_validation',
  'error_handling',
  'logging',
  'env_config',
];

export const projectConfigSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(100),
  description: z.string().trim().max(500).optional().default(''),
  category: z
    .enum(['saas', 'ecommerce', 'internal-tool', 'crm', 'api-platform', 'custom'])
    .optional()
    .default('saas'),
  identifier: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, 'Identifier must be lowercase alphanumeric with hyphens'),
  technologies: z.object({
    frontend: z.literal('react-vite'),
    backend: z.literal('express'),
    database: z.literal('mongodb'),
    css: z.literal('tailwind'),
    auth: z.enum(['jwt', 'none']).default('jwt'),
    api: z.literal('rest'),
  }),
  selectedFeatures: z.array(z.enum(ALLOWED_FEATURES)).default([]),
  structure: z.object({
    architecturePattern: z.enum(['feature-based', 'mvc']).default('mvc'),
    clientFolder: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .regex(/^[a-zA-Z0-9_-]+$/)
      .default('client'),
    serverFolder: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .regex(/^[a-zA-Z0-9_-]+$/)
      .default('server'),
    separateFrontendBackend: z.boolean().default(true),
  }),
});

export const createProjectSchema = z.object({
  projectName: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional().default(''),
  configuration: projectConfigSchema,
  selectedFeatures: z.array(z.enum(ALLOWED_FEATURES)).default([]),
  architecture: z
    .object({
      nodes: z.array(z.any()).default([]),
      edges: z.array(z.any()).default([]),
    })
    .optional(),
});

export const updateProjectSchema = createProjectSchema.partial();
