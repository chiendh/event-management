import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import ldap from "ldapjs";
import { prisma } from "@/lib/db";

async function ldapAuth(username: string, password: string): Promise<any> {
    return new Promise((resolve, reject) => {
        const url = process.env.LDAP_URI;
        if (!url) return reject(new Error('LDAP_URI not defined'));

        const client = ldap.createClient({ url });

        client.on('error', (err) => {
            console.error('LDAP Client Error:', err);
            reject(err);
        });

        const adminDN = process.env.LDAP_ADMIN_DN || '';
        const adminPwd = process.env.LDAP_ADMIN_PASSWORD || '';

        // 1. Bind with Admin/Service Account
        client.bind(adminDN, adminPwd, (err) => {
            if (err) {
                console.error('LDAP Admin Bind Error:', err);
                client.unbind();
                return reject(new Error('LDAP Admin Bind Failed'));
            }

            // 2. Search for the user
            const opts = {
                filter: `(sAMAccountName=${username})`,
                scope: 'sub' as const,
                attributes: ['dn', 'cn', 'mail', 'department', 'sAMAccountName', 'displayName', 'title']
            };

            client.search(process.env.LDAP_BASE_DN || '', opts, (err, res) => {
                if (err) {
                    client.unbind();
                    return reject(err);
                }

                let userEntry: any = null;

                res.on('searchEntry', (entry: any) => {
                    userEntry = entry.object;
                });

                res.on('end', () => {
                    if (!userEntry) {
                        client.unbind();
                        return reject(new Error('User not found'));
                    }

                    // 3. Verify user password by binding with their DN
                    const userDN = userEntry.dn;

                    // Create a new client for user verification to avoid weird state
                    const verifyClient = ldap.createClient({ url });

                    verifyClient.bind(userDN, password, (err) => {
                        verifyClient.unbind();
                        client.unbind();

                        if (err) {
                            return reject(new Error('Invalid password'));
                        }

                        // Auth Successful
                        resolve({
                            ldapUsername: userEntry.sAMAccountName || username,
                            fullName: userEntry.displayName || userEntry.cn || username,
                            email: userEntry.mail,
                            department: userEntry.department || 'N/A',
                            // Add extra mapping if needed
                        });
                    });
                });

                res.on('error', (err) => {
                    client.unbind();
                    reject(err);
                });
            });
        });
    });
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'Active Directory',
            credentials: {
                username: { label: "Username", type: "text" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) return null;

                try {
                    let ldapUser;

                    // Prefer Real LDAP if configured
                    if (process.env.LDAP_URI) {
                        ldapUser = await ldapAuth(credentials.username, credentials.password);
                    }
                    // Fallback to Dev Mock only if LDAP config missing
                    else if (process.env.NODE_ENV === 'development') {
                        if (credentials.username === 'admin') ldapUser = { ldapUsername: 'admin', fullName: 'Admin User', email: 'admin@htsc.com', department: 'IT', isAdmin: true };
                        else ldapUser = { ldapUsername: credentials.username, fullName: 'Test User', email: `${credentials.username}@htsc.com`, department: 'Deck Dept' };
                    } else {
                        return null;
                    }

                    // Sync to DB
                    const user = await prisma.user.upsert({
                        where: { ldapUsername: ldapUser.ldapUsername as string },
                        update: {
                            fullName: ldapUser.fullName as string,
                            email: ldapUser.email as string, // Might be null/undefined?
                            department: ldapUser.department as string,
                        },
                        create: {
                            ldapUsername: ldapUser.ldapUsername as string,
                            fullName: ldapUser.fullName as string,
                            email: ldapUser.email as string || `${ldapUser.ldapUsername}@htsc.local`,
                            department: ldapUser.department as string,
                            isAdmin: ldapUser.isAdmin || false,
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
