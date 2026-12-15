import { db } from "@/db/db";

export async function getBrands() {
  return await db.query.brands.findMany();
}
