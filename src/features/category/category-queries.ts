import { db } from "@/db/db";

export async function getCategories() {
  return db.query.categories.findMany({
    orderBy: { sortOrder: "asc", id: "asc" },
  });
}
