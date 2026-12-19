import { db } from "@/db/db";

export async function getBrands() {
  return db.query.brands.findMany();
}
