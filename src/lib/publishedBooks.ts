import { cache } from "react";
import { adminDb } from "./firebaseAdmin";
import { resource, type Book } from "./notebooks";
export const books = adminDb.collection("managedNotebooks");
export const published = cache(async () => {
  const snapshot = await books.where("published", "==", true).get();
  return snapshot.docs
    .map((d) => d.data() as Book)
    .sort((a, b) =>
      a.title.localeCompare(b.title, undefined, { numeric: true }),
    );
});
export async function additions(slug: string) {
  return (await availableBooks()).filter((b) => b.slug === slug).map(resource);
}
export async function availableBooks() {
  try {
    return await published();
  } catch (error) {
    console.error("Notebook query unavailable", error);
    return [];
  }
}
