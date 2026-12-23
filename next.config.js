export default {
  poweredByHeader: false,
  // The page itself is plain HTML in public/. Next.js serves it and the API.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/index.html" }] };
  },
};
