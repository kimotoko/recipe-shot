import { z } from "zod";

const trimmedNullableStringSchema = z
  .string()
  .trim()
  .nullable()
  .transform((value) => (value === "" ? null : value));

export const shoppingListIngredientSchema = z.object({
  name: z.string().trim().min(1),
  amount: z.number().nullable(),
  unit: trimmedNullableStringSchema,
  note: trimmedNullableStringSchema.optional(),
});

export const createShoppingListInputSchema = z.object({
  title: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value !== "" ? value : undefined)),
  recipeName: z.string().trim().min(1),
  originalServings: z.number().nullable(),
  targetServings: z.number().nullable(),
  ingredients: z.array(shoppingListIngredientSchema),
});

export const toggleFavoriteInputSchema = z.object({
  favorited: z.boolean(),
});

export const shoppingListIdParamsSchema = z.object({
  id: z.string().uuid(),
});
