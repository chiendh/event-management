import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import ldap from "ldapjs";
import { prisma } from "@/lib/db";

async function ldapAuth(username: string, password: string): Promise<any> {
    return new Promise((resolve, reject) => {
        const client = ldap.createClient({ url: process.env.LDAP_URI || 'ldap://localhost:389' });
        const bindDN = `uid=${username},${process.env.LDAP_BASE_DN}`;

        client.on('error', (err) => {
            console.error('LDAP Client Error:', err);
            reject(err);
        });

        client.bind(bindDN, password, (err) => {
            if (err) return reject(err);

            const opts = {
                filter: `(uid=${username})`,
                scope: 'sub' as const,
                attributes: ['cn', 'mail', 'departmentNumber']
            };

            client.search(process.env.LDAP_BASE_DN || '', opts, (err, res) => {
                if (err) return reject(err);

                let user: any = null;
                res.on('searchEntry', (entry: any) => {
                    const obj = entry.object;
                    user = {
                        ldapUsername: obj.uid || username,
                        fullName: obj.cn || username,
                        email: obj.mail,
                        department: obj.departmentNumber
                    };
                });
                res.on('end', () => {
                    client.unbind();
                    if (user) resolve(user);
                    else reject(new Error('User not found'));
                });
                res.on('error', (err) => reject(err));
            });
        });
    });
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'LDAP',
            credentials: {
                username: { label: "Username", type: "text" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) return null;

                try {
                    let ldapUser;

                    // DEV MOCK
                    if (process.env.NODE_ENV === 'development' && !process.env.LDAP_URI) {
                        if (credentials.username === 'admin') ldapUser = { ldapUsername: 'admin', fullName: 'Admin User', email: 'admin@htsc.com', department: 'IT', isAdmin: true };
                        else ldapUser = { ldapUsername: credentials.username, fullName: 'Test User', email: `${credentials.username}@htsc.com`, department: 'Deck Dept' };
                    } else {
                        ldapUser = await ldapAuth(credentials.username, credentials.password);
                    }

                    // Sync to DB
                    const user = await prisma.user.upsert({
                        where: { ldapUsername: ldapUser.ldapUsername as string },
                        update: {
                            fullName: ldapUser.fullName as string,
                            email: ldapUser.email as string,
                            department: ldapUser.department as string,
                        },
                        create: {
                            ldapUsername: ldapUser.ldapUsername as string,
                            fullName: ldapUser.fullName as string,
                            email: ldapUser.email as string,
                            department: ldapUser.department as string,
                            isAdmin: ldapUser.isAdmin || false, // Only manual admin creation normally
                        }
                    });

                    return {
                        id: user.id,
                        name: user.fullName,
                        email: user.email,
                        image: null,
                        ldapUsername: user.ldapUsername,
                        isAdmin: user.isAdmin,
                        department: user.department
                    };
                } catch (e) {
                    console.error("Auth Fail:", e);
                    return null;
                }
            }
        })
    ],
    pages: { signIn: '/auth/signin' },
    session: { strategy: "jwt" },
    callbacks: {
        async jwt({ token, user }: any) {
            if (user) {
                token.id = user.id;
                token.ldapUsername = user.ldapUsername;
                token.isAdmin = user.isAdmin;
                token.department = user.department;
            }
            return token;
        },
        async session({ session, token }: any) {
            if (session.user) {
                session.user.id = token.id;
                session.user.ldapUsername = token.ldapUsername;
                session.user.isAdmin = token.isAdmin;
                session.user.department = token.department;
            }
            return session;
        }
    }
};
