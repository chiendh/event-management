import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            ldapUsername: string;
            department?: string | null;
            isAdmin: boolean;
        } & DefaultSession["user"]
    }

    interface User {
        id: string;
        ldapUsername: string;
        department?: string | null;
        isAdmin: boolean;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        ldapUsername: string;
        department?: string | null;
        isAdmin: boolean;
    }
}
