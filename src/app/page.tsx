import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Full-Stack Next.js App
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Built with Next.js, TypeScript, Tailwind CSS, and Prisma
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Features
            </h2>
            <ul className="space-y-3 text-gray-600 dark:text-gray-300">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Next.js 15 with App Router
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                TypeScript for type safety
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Tailwind CSS for styling
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Prisma ORM with PostgreSQL
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                RESTful API routes
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              API Endpoints
            </h2>
            <div className="space-y-4 text-gray-600 dark:text-gray-300">
              <div>
                <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">
                  GET /api/users
                </code>
                <p className="text-sm mt-1">Fetch all users</p>
              </div>
              <div>
                <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">
                  POST /api/users
                </code>
                <p className="text-sm mt-1">Create a new user</p>
              </div>
              <div>
                <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">
                  GET /api/posts
                </code>
                <p className="text-sm mt-1">Fetch all posts</p>
              </div>
              <div>
                <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">
                  POST /api/posts
                </code>
                <p className="text-sm mt-1">Create a new post</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6 max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
              Next Steps
            </h3>
            <ol className="text-left text-blue-800 dark:text-blue-200 space-y-2 list-decimal list-inside">
              <li>Set up your PostgreSQL database</li>
              <li>Update the DATABASE_URL in your .env file</li>
              <li>Run <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">npx prisma migrate dev</code> to create tables</li>
              <li>Test the API endpoints using the examples above</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  );
}
