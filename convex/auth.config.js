/** @type {import("convex/server").AuthConfig} */
const authConfig = {
  providers: [
    {
      domain: "https://civil-frog-72.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
};

export default authConfig;
