import { MongoClient } from "mongodb";
import { requireEnv } from "./env";

// Kept on globalThis so reloading code in development reuses the connection.
export const client = (globalThis.mongoClient ??= new MongoClient(requireEnv("MONGODB_URI")));
export const db = client.db(process.env.MONGODB_DB || "todoapp");
