import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("stdio_space");

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,

  // Ei origin gulo theke asha request allow hobe (403 fix)
  trustedOrigins: [
    baseURL,
    "http://localhost:3000",
    "https://studio-space-bice.vercel.app",
    "https://studio-space-jannat8.vercel.app",
    "https://*.vercel.app", // preview deployment-er jonno
  ],

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      
      redirectURI: `${baseURL}/api/auth/callback/google`,
    },
  },

  plugins: [jwt({ jwt: { expirationTime: "7d" } })],

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
});