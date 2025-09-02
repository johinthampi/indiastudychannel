import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import axios from "axios";
import { BASE_URL } from "@/services/baseUrl";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const res = await axios.post(
            `${BASE_URL}/user/login`,
            {
              email: credentials.email,
              password: credentials.password,
            },
            { withCredentials: true }
          );

          console.log("Authorize Response:", res.data);
          if (res.data.token && res.data.user) {
            return {
              accessToken: res.data.token,
              ...res.data.user,
            };
          }

          throw new Error("Invalid email or password");
        } catch (err) {
          throw new Error(
            err.response?.data?.message || "Authentication failed"
          );
        }
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  // jwt: {
  //   secret: process.env.NEXTAUTH_SECRET,
  //   encryption: false, // 👈 Add this line
  // },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          redirect: user.redirect,
        };
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = token.user;
      return session;
    },
  },
};



const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
